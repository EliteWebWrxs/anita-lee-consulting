import { readEnv } from "@/lib/integrations/env";
import { fetchWithRetry } from "@/lib/integrations/http";

/**
 * Cloudflare Turnstile server-side check (siteverify). Fails closed: no
 * secret, a timeout, or any error = not verified. Local development uses
 * Cloudflare's documented test keys (see docs/integrations.md "Implemented").
 */
export const TURNSTILE_FIELD = "cf-turnstile-response";
const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileResult = { ok: true } | { ok: false; reason: "not_configured" | "missing_token" | "rejected" | "unavailable" };

export async function verifyTurnstile(
  token: string | null,
  remoteIp: string | null,
  options: { fetchImpl?: typeof fetch; env?: NodeJS.ProcessEnv } = {},
): Promise<TurnstileResult> {
  const secret = readEnv("TURNSTILE_SECRET_KEY", options.env);
  if (!secret) return { ok: false, reason: "not_configured" };
  if (!token || token.length > 2048) return { ok: false, reason: "missing_token" };

  const body = new URLSearchParams({ secret, response: token, idempotency_key: crypto.randomUUID() });
  if (remoteIp) body.set("remoteip", remoteIp);
  try {
    const response = await fetchWithRetry(
      SITEVERIFY_URL,
      { method: "POST", body },
      { timeoutMs: 5_000, retryDelaysMs: [300], fetchImpl: options.fetchImpl },
    );
    if (!response.ok) return { ok: false, reason: "unavailable" };
    const data = (await response.json()) as { success?: unknown };
    return data.success === true ? { ok: true } : { ok: false, reason: "rejected" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
