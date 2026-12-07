import { handleCalWebhook } from "@/lib/booking/calcom-webhook";
import { readEnv } from "@/lib/integrations/env";
import { createMailchimpApi, mailchimpConfig } from "@/lib/mailchimp/client";

/** Cal.com BOOKING_CREATED -> Mailchimp tag. 503 until CALCOM_WEBHOOK_SECRET is set. */
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const mailchimp = mailchimpConfig();
  return handleCalWebhook(request, {
    secret: readEnv("CALCOM_WEBHOOK_SECRET"),
    consentField: readEnv("CALCOM_CONSENT_FIELD") ?? "marketing-consent",
    mailchimp: mailchimp ? createMailchimpApi(mailchimp) : null,
  });
}
