import "server-only";
import { measurementProtocolConfig, sendMeasurementProtocol } from "@/lib/analytics/measurement-protocol";
import { createEmailSender, emailConfig } from "@/lib/email/client";
import { createMailchimpApi, mailchimpConfig } from "@/lib/mailchimp/client";
import { SITE_URL } from "@/lib/site";
import { getStripe } from "@/lib/stripe/client";
import { describeGrantKeys } from "@/lib/stripe/prices";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { runOutbox, type OutboxRunResult } from "./process";

/** Wires real providers into the outbox worker. null = Supabase secret key not configured. */
export async function processOutbox(options: { limit?: number } = {}): Promise<OutboxRunResult | null> {
  const db = createSupabaseAdminClient();
  if (!db) return null;
  const email = emailConfig();
  const mailchimp = mailchimpConfig();
  return runOutbox(
    {
      db,
      stripe: getStripe(),
      email: email ? { send: createEmailSender(email), config: email } : null,
      mailchimp: mailchimp ? createMailchimpApi(mailchimp) : null,
      ga: measurementProtocolConfig() ? (input) => sendMeasurementProtocol(input) : null,
      describeGrantKeys,
      siteUrl: SITE_URL,
    },
    options,
  );
}
