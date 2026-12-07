import { verifyTurnstile, TURNSTILE_FIELD } from "./turnstile";
import { createRateLimiter, type RateLimiter } from "./rate-limit";

/**
 * Spam checks for public forms, cheapest first:
 *   honeypot (hidden "website" field must be empty)
 *   minimum fill time ("startedAt" hidden field, 3 s)
 *   per-IP rate limit (5 per 10 minutes per form)
 *   Turnstile (network, fails closed)
 * Honeypot and too-fast submissions are treated as bots: the caller shows a
 * normal success message and sends nothing.
 */
export const HONEYPOT_FIELD = "website";
export const STARTED_AT_FIELD = "startedAt";
export const MIN_FILL_MS = 3_000;

export type SpamVerdict =
  | { ok: true }
  | { ok: false; reason: "bot" }
  | { ok: false; reason: "rate_limited" }
  | { ok: false; reason: "captcha_failed" }
  | { ok: false; reason: "not_configured" };

const limiter: RateLimiter = createRateLimiter(5, 10 * 60_000);

export function resetSpamLimiter(): void {
  limiter.reset();
}

export async function checkSpam(
  form: FormData,
  context: { formName: string; ip: string | null; now?: number; fetchImpl?: typeof fetch },
): Promise<SpamVerdict> {
  const honeypot = form.get(HONEYPOT_FIELD);
  if (typeof honeypot === "string" && honeypot.trim() !== "") return { ok: false, reason: "bot" };

  const now = context.now ?? Date.now();
  const startedAt = Number(form.get(STARTED_AT_FIELD));
  if (Number.isFinite(startedAt) && startedAt > 0 && now - startedAt < MIN_FILL_MS) return { ok: false, reason: "bot" };

  if (!limiter.take(`${context.formName}:${context.ip ?? "unknown"}`, now)) return { ok: false, reason: "rate_limited" };

  const token = form.get(TURNSTILE_FIELD);
  const result = await verifyTurnstile(typeof token === "string" ? token : null, context.ip, { fetchImpl: context.fetchImpl });
  if (result.ok) return { ok: true };
  return { ok: false, reason: result.reason === "not_configured" ? "not_configured" : "captcha_failed" };
}

/** Client IP from the platform's proxy headers (Vercel sets x-forwarded-for). */
export function clientIp(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headers.get("x-real-ip")?.trim() || null;
  return ip && ip.length <= 64 ? ip : null;
}
