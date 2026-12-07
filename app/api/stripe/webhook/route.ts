import { after } from "next/server";
import { processOutbox } from "@/lib/outbox/run";
import { getStripe, getStripeWebhookSecret } from "@/lib/stripe/client";
import { resolvePriceGrants } from "@/lib/stripe/prices";
import { processStripeEvent } from "@/lib/stripe/webhook";
import { handleStripeWebhook } from "@/lib/stripe/webhook-route";
import { subscriptionGraceDays } from "@/lib/stripe/settings";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logIntegration, errorCode } from "@/lib/integrations/log";

/**
 * Stripe webhook. Access is granted ONLY here (docs/integrations.md 3).
 * Local: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request): Promise<Response> {
  const stripe = getStripe();
  const secret = getStripeWebhookSecret();
  const db = createSupabaseAdminClient();

  return handleStripeWebhook(request, {
    configured: Boolean(stripe && secret && db),
    verify: (rawBody, signature) => stripe!.webhooks.constructEvent(rawBody, signature, secret!),
    process: (event) =>
      processStripeEvent(event, {
        stripe: stripe!,
        db: db!,
        resolvePriceGrants,
        graceDays: subscriptionGraceDays(),
      }),
    // Side effects (emails, Mailchimp, GA4) run from the outbox. Kick it now;
    // the cron route retries anything this misses.
    afterSuccess: () =>
      after(async () => {
        try {
          await processOutbox({ limit: 10 });
        } catch (error) {
          logIntegration("outbox", { trigger: "webhook", error: errorCode(error) }, "warn");
        }
      }),
  });
}
