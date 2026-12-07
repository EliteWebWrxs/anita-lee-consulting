import type { EmailSender } from "@/lib/email/client";
import { inquiryNotificationEmail } from "@/lib/email/templates";
import { errorCode, logIntegration } from "@/lib/integrations/log";
import type { MailchimpApi } from "@/lib/mailchimp/client";
import { upsertSignup } from "@/lib/mailchimp/contacts";
import { INQUIRY_TAGS } from "@/lib/mailchimp/tags";
import { checkSpam } from "./spam";
import { isEmail, normalizeEmail, readText } from "./validate";

/**
 * Speaking inquiry and contact form handling: validate, spam checks
 * (honeypot, timing, rate limit, Turnstile), then email Anita's inbox via
 * Resend with reply-to = the sender. Messages are not stored anywhere else.
 * Marketing consent (optional checkbox) adds the person to Mailchimp as
 * pending (double opt-in); the message text is never sent to Mailchimp.
 */
export type InquiryKind = "speaking" | "contact";
export type InquiryField = "name" | "email" | "message";
export type InquiryState = {
  status: "idle" | "invalid" | "sent" | "blocked" | "not-configured" | "error";
  errors: Partial<Record<InquiryField, string>>;
  message?: string;
};

export type InquiryDeps = {
  ip: string | null;
  send: EmailSender | null;
  inbox: string | null;
  mailchimp: MailchimpApi | null;
  fetchImpl?: typeof fetch;
};

const SPEAKING_FIELDS: [string, string, number][] = [
  ["organization", "Organization", 150],
  ["eventName", "Event", 150],
  ["eventDate", "Date(s)", 60],
  ["location", "Location or virtual", 150],
  ["audienceSize", "Audience size", 40],
  ["audienceType", "Audience", 150],
  ["budget", "Budget range", 60],
];
const CONTACT_FIELDS: [string, string, number][] = [["role", "I'm a", 40]];

export async function handleInquiry(kind: InquiryKind, form: FormData, deps: InquiryDeps): Promise<InquiryState> {
  const name = readText(form, "name", 100);
  const email = normalizeEmail(readText(form, "email", 254));
  const message = readText(form, "message", 4000);

  const errors: InquiryState["errors"] = {};
  if (!name) errors.name = "Enter your name.";
  if (!isEmail(email)) errors.email = "Enter an email address like name@example.com.";
  if (!message) errors.message = kind === "speaking" ? "Tell us about your event." : "Enter your message.";
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  const spam = await checkSpam(form, { formName: kind, ip: deps.ip, fetchImpl: deps.fetchImpl });
  if (!spam.ok) {
    if (spam.reason === "bot") return { status: "sent", errors: {} }; // look normal, send nothing
    if (spam.reason === "not_configured") return { status: "not-configured", errors: {} };
    return {
      status: "blocked",
      errors: {},
      message: spam.reason === "rate_limited" ? "Too many messages. Please wait a few minutes." : "Please complete the spam check and try again.",
    };
  }
  if (!deps.send || !deps.inbox) return { status: "not-configured", errors: {} };

  const extra = (kind === "speaking" ? SPEAKING_FIELDS : CONTACT_FIELDS).map(
    ([field, label, max]) => [label, readText(form, field, max)] as [string, string],
  );
  const consented = form.get("marketingConsent") === "yes";
  const fields = Object.fromEntries([["Name", name], ["Email", email], ...extra, ["Message", message], ["Email list opt-in", consented ? "yes" : "no"]]);
  const rendered = inquiryNotificationEmail(kind, fields);

  try {
    await deps.send({
      to: deps.inbox,
      replyTo: email,
      ...rendered,
      idempotencyKey: `inquiry/${crypto.randomUUID()}`,
      category: kind,
    });
  } catch (error) {
    logIntegration("inquiry", { kind, outcome: "send_failed", error: errorCode(error) }, "error");
    return { status: "error", errors: {} };
  }

  if (consented && deps.mailchimp) {
    try {
      await upsertSignup(deps.mailchimp, {
        email,
        firstName: name.split(/\s+/)[0] ?? null,
        tags: [{ name: INQUIRY_TAGS[kind], status: "active" }],
        ip: deps.ip,
      });
    } catch (error) {
      logIntegration("inquiry", { kind, outcome: "mailchimp_failed", error: errorCode(error) }, "warn");
    }
  }
  logIntegration("inquiry", { kind, outcome: "sent", consent: consented });
  return { status: "sent", errors: {} };
}
