import type { EmailSender } from "@/lib/email/client";
import { inquiryNotificationEmail } from "@/lib/email/templates";
import { errorCode, logIntegration } from "@/lib/integrations/log";
import type { MailchimpApi } from "@/lib/mailchimp/client";
import { upsertSignup } from "@/lib/mailchimp/contacts";
import { INQUIRY_TAGS } from "@/lib/mailchimp/tags";
import { checkSpam } from "./spam";
import { INQUIRY_ERRORS, INQUIRY_FIELDS, type InquiryKind } from "./inquiry-fields";
import { isEmail, normalizeEmail } from "./validate";

/**
 * Speaking inquiry and contact form handling: validate, spam checks
 * (honeypot, timing, rate limit, Turnstile), then email Anita's inbox via
 * Resend with reply-to = the sender. Messages are not stored anywhere else.
 * Marketing consent (optional checkbox) adds the person to Mailchimp as
 * pending (double opt-in); the message text is never sent to Mailchimp.
 */
export type { InquiryKind };
export type InquiryState = {
  status: "idle" | "invalid" | "sent" | "blocked" | "not-configured" | "error";
  /** Field name → message (field names from lib/forms/inquiry-fields.ts). */
  errors: Partial<Record<string, string>>;
  message?: string;
  /** What the visitor typed, echoed back when not sent (React resets the form after an action). */
  values?: Record<string, string>;
};

export type InquiryDeps = {
  ip: string | null;
  send: EmailSender | null;
  inbox: string | null;
  mailchimp: MailchimpApi | null;
  fetchImpl?: typeof fetch;
};

/** Validates against the shared field list: required fields, select options, lengths. Truncation never happens silently. */
export function validateInquiry(kind: InquiryKind, form: FormData): { values: Record<string, string>; errors: InquiryState["errors"] } {
  const values: Record<string, string> = {};
  const errors: InquiryState["errors"] = {};
  for (const field of INQUIRY_FIELDS[kind]) {
    const raw = form.get(field.name);
    const value = typeof raw === "string" ? raw.trim() : "";
    const condition = field.showWhen;
    if (condition && values[condition.field] !== condition.value) continue;

    if (field.type === "email") {
      const email = normalizeEmail(value);
      if (!email) errors[field.name] = INQUIRY_ERRORS.emailEmpty;
      else if (!isEmail(email)) errors[field.name] = INQUIRY_ERRORS.emailInvalid;
      values[field.name] = email;
      continue;
    }
    if (value.length > field.max) errors[field.name] = INQUIRY_ERRORS.tooLong(field.max);
    else if (field.options && value && !field.options.includes(value)) errors[field.name] = INQUIRY_ERRORS.choose;
    else if (field.required && !value) errors[field.name] = field.type === "select" ? INQUIRY_ERRORS.choose : (field.error ?? INQUIRY_ERRORS.choose);
    values[field.name] = value;
  }
  return { values, errors };
}

export async function handleInquiry(kind: InquiryKind, form: FormData, deps: InquiryDeps): Promise<InquiryState> {
  const { values, errors } = validateInquiry(kind, form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  const name = values.name ?? "";
  const email = values.email ?? "";

  const spam = await checkSpam(form, { formName: kind, ip: deps.ip, fetchImpl: deps.fetchImpl });
  if (!spam.ok) {
    if (spam.reason === "bot") return { status: "sent", errors: {} }; // look normal, send nothing
    if (spam.reason === "not_configured") return { status: "not-configured", errors: {} };
    return {
      status: "blocked",
      errors: {},
      message:
        spam.reason === "rate_limited"
          ? "Too many tries in a row. Please wait a few minutes and try again."
          : "We couldn't confirm you're not a bot. Please try again.",
    };
  }
  if (!deps.send || !deps.inbox) return { status: "not-configured", errors: {} };

  const consented = form.get("marketingConsent") === "yes";
  const fields = Object.fromEntries([
    ...INQUIRY_FIELDS[kind].map((field) => [field.label, values[field.name] ?? ""]),
    ["Email list opt-in", consented ? "yes" : "no"],
  ]);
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
