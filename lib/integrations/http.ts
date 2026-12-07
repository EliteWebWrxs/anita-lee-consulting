/**
 * fetch with a timeout and a small, bounded retry for SAFE requests only
 * (GET, or writes the provider treats as idempotent such as Mailchimp's
 * PUT-by-subscriber-hash). Retries on network errors, timeouts, 429 and 5xx,
 * honouring Retry-After (capped). Longer back-off belongs to the outbox.
 */
export class HttpTimeoutError extends Error {
  constructor(public readonly url: string) {
    super("Request timed out");
    this.name = "HttpTimeoutError";
  }
}

export type RetryOptions = {
  timeoutMs?: number;
  /** Delays before each retry, in ms. Empty = no retry (use for non-idempotent requests). */
  retryDelaysMs?: readonly number[];
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
};

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const MAX_RETRY_AFTER_MS = 5_000;

export function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

export async function fetchWithRetry(url: string, init: RequestInit, options: RetryOptions = {}): Promise<Response> {
  const { timeoutMs = 8_000, retryDelaysMs = [], fetchImpl = fetch, sleep = defaultSleep } = options;
  let attempt = 0;
  for (;;) {
    let response: Response | null = null;
    let failure: unknown = null;
    try {
      response = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
    } catch (error) {
      failure =
        error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")
          ? new HttpTimeoutError(url)
          : error;
    }

    const retryable = response ? isRetryableStatus(response.status) : true;
    const delay = retryDelaysMs[attempt];
    if (!retryable || delay === undefined) {
      if (response) return response;
      throw failure;
    }

    const retryAfter = Number(response?.headers.get("retry-after"));
    const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, MAX_RETRY_AFTER_MS) : delay;
    attempt += 1;
    await sleep(wait);
  }
}
