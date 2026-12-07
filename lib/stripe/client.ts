import "server-only";
import Stripe from "stripe";
import { readEnv } from "@/lib/integrations/env";

/**
 * Server-only Stripe client. Returns null when STRIPE_SECRET_KEY is missing
 * or a placeholder; callers fail closed (503 / "checkout unavailable").
 *
 * The SDK pins the API version it was built for (stripe 23.2.0 ->
 * 2026-11-18.endive). Set the webhook endpoint to the same version.
 * Retries: the SDK retries network errors, 409/429/5xx and adds an
 * idempotency key to retried POSTs, so retries are safe.
 */
export const STRIPE_API_VERSION = "2026-11-18.endive" as const;

let cached: { key: string; client: Stripe } | null = null;

export function getStripe(): Stripe | null {
  const key = readEnv("STRIPE_SECRET_KEY");
  if (!key || !/^(sk|rk)_(test|live)_/.test(key)) return null;
  if (cached?.key !== key) {
    cached = {
      key,
      client: new Stripe(key, {
        apiVersion: STRIPE_API_VERSION,
        maxNetworkRetries: 2,
        timeout: 10_000,
        appInfo: { name: "alc-website" },
      }),
    };
  }
  return cached.client;
}

export function getStripeWebhookSecret(): string | null {
  const secret = readEnv("STRIPE_WEBHOOK_SECRET");
  return secret && secret.startsWith("whsec_") ? secret : null;
}
