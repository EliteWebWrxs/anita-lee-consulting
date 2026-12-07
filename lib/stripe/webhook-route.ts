import type Stripe from "stripe";
import { errorCode, logIntegration } from "@/lib/integrations/log";
import type { WebhookOutcome } from "./webhook";

/**
 * HTTP layer of the Stripe webhook, kept free of Next imports so it can be
 * tested with plain Request objects.
 *   503 not configured (no secret key / webhook secret / Supabase secret key)
 *   400 missing or bad signature (nothing is written)
 *   500 processing failed (Stripe retries)
 *   200 processed, ignored, or duplicate
 */
export type WebhookRouteDeps = {
  configured: boolean;
  /** stripe.webhooks.constructEvent bound to the endpoint secret. Throws on a bad signature. */
  verify(rawBody: string, signature: string): Stripe.Event;
  process(event: Stripe.Event): Promise<WebhookOutcome>;
  /** Best-effort follow-up (e.g. kick the outbox in after()). Must not throw. */
  afterSuccess?(): void;
};

const json = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

export async function handleStripeWebhook(request: Request, deps: WebhookRouteDeps): Promise<Response> {
  if (!deps.configured) return json(503, { error: "not configured" });

  const signature = request.headers.get("stripe-signature");
  // Raw body: the signature is over the exact bytes Stripe sent.
  const rawBody = await request.text();
  if (!signature) {
    logIntegration("stripe.webhook", { outcome: "rejected", reason: "missing_signature" }, "warn");
    return json(400, { error: "missing signature" });
  }

  let event: Stripe.Event;
  try {
    event = deps.verify(rawBody, signature);
  } catch {
    logIntegration("stripe.webhook", { outcome: "rejected", reason: "bad_signature" }, "warn");
    return json(400, { error: "bad signature" });
  }

  try {
    const outcome = await deps.process(event);
    logIntegration("stripe.webhook", { event: event.id, type: event.type, outcome });
    deps.afterSuccess?.();
    return json(200, { received: true, outcome });
  } catch (error) {
    logIntegration("stripe.webhook", { event: event.id, type: event.type, outcome: "failed", error: errorCode(error) }, "error");
    return json(500, { error: "processing failed" });
  }
}
