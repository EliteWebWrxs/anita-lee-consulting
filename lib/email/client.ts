import "server-only";
import { Resend } from "resend";
import { readEnv } from "@/lib/integrations/env";

/**
 * Transactional email through the Resend API (server only). Auth emails
 * (magic link, reset, confirm) are sent by Supabase Auth over Resend SMTP,
 * configured in the Supabase dashboard, not here.
 */
export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
  /** Resend dedupes sends with the same key for 24 h: safe retries. */
  idempotencyKey: string;
  /** Category for Resend's dashboard. No personal data. */
  category: string;
};

export type EmailSender = (message: EmailMessage) => Promise<{ id: string }>;

export type EmailConfig = { apiKey: string; from: string; replyTo: string | null; inbox: string | null; adminInbox: string | null };

export function emailConfig(env: NodeJS.ProcessEnv = process.env): EmailConfig | null {
  const apiKey = readEnv("RESEND_API_KEY", env);
  const from = readEnv("EMAIL_FROM", env);
  if (!apiKey || !from) return null;
  const inbox = readEnv("CONTACT_INBOX_EMAIL", env);
  return {
    apiKey,
    from,
    replyTo: readEnv("EMAIL_REPLY_TO", env),
    inbox,
    adminInbox: readEnv("ADMIN_ALERT_EMAIL", env) ?? inbox,
  };
}

export class EmailSendError extends Error {
  constructor(public readonly code: string) {
    super(`Email send failed: ${code}`);
    this.name = "EmailSendError";
  }
}

export function createEmailSender(config: EmailConfig): EmailSender {
  const resend = new Resend(config.apiKey);
  return async (message) => {
    const { data, error } = await resend.emails.send(
      {
        from: config.from,
        to: message.to,
        subject: message.subject,
        text: message.text,
        replyTo: message.replyTo ?? config.replyTo ?? undefined,
        tags: [{ name: "category", value: message.category }],
      },
      { idempotencyKey: message.idempotencyKey },
    );
    if (error || !data) throw new EmailSendError(error?.name ?? "no_data");
    return { id: data.id };
  };
}
