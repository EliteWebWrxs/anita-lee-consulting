/**
 * Plain-text email templates. COPY IS A PLACEHOLDER: content-writer writes
 * the final wording in phase 2. Every block marked [NEEDED: copy] must be
 * replaced before go-live. Keep links on their own line.
 *
 * Rules: no health information, no internal ids, no amounts other than
 * what the buyer paid. Links carry single-use tokens: never log the output.
 */
export type RenderedEmail = { subject: string; text: string };

const SIGN_OFF = "[NEEDED: copy: sign-off]\nAnita Lee Consulting";

export function accessReadyEmail(input: { items: string[]; signInUrl: string; amount: string | null }): RenderedEmail {
  return {
    subject: "[NEEDED: copy] Your access is ready",
    text: [
      "[NEEDED: copy: greeting and thank-you]",
      "",
      "You now have access to:",
      ...input.items.map((item) => `- ${item}`),
      input.amount ? `\nAmount paid: ${input.amount} (Stripe emails your official receipt separately.)` : "",
      "",
      "Sign in to start:",
      input.signInUrl,
      "",
      SIGN_OFF,
    ].join("\n"),
  };
}

export function accessInviteEmail(input: {
  items: string[];
  setupUrl: string;
  claimUrl: string;
  amount: string | null;
  claimDays: number;
}): RenderedEmail {
  return {
    subject: "[NEEDED: copy] Set up your account to get started",
    text: [
      "[NEEDED: copy: greeting and thank-you]",
      "",
      "Your purchase:",
      ...input.items.map((item) => `- ${item}`),
      input.amount ? `\nAmount paid: ${input.amount} (Stripe emails your official receipt separately.)` : "",
      "",
      "New here? Create your account with this email address:",
      input.setupUrl,
      "",
      "Already have an account under a different email? Sign in with that account, then open this link to add the purchase to it:",
      input.claimUrl,
      `(This link works once and expires in ${input.claimDays} days.)`,
      "",
      SIGN_OFF,
    ].join("\n"),
  };
}

export function paymentFailedEmail(input: { items: string[]; retryUrl: string }): RenderedEmail {
  return {
    subject: "[NEEDED: copy] Your payment didn’t go through",
    text: [
      "[NEEDED: copy: the bank payment for your order didn't complete, so no access was given and nothing was charged.]",
      "",
      ...input.items.map((item) => `- ${item}`),
      "",
      "You can try again here:",
      input.retryUrl,
      "",
      SIGN_OFF,
    ].join("\n"),
  };
}

export function adminFlagEmail(input: { ref: string; adminUrl: string }): RenderedEmail {
  const [kind] = input.ref.split(":");
  return {
    subject: `Website: needs attention (${kind})`,
    text: [
      "Something on the website needs a decision from you.",
      "",
      `Type: ${kind}`,
      `Reference: ${input.ref}`,
      "",
      "Open the admin view (sign in as admin) and check Stripe for details:",
      input.adminUrl,
    ].join("\n"),
  };
}

export type InquiryFields = Record<string, string>;

/** Notification to Anita's inbox. Contains the submitter's message: send only to CONTACT_INBOX_EMAIL. */
export function inquiryNotificationEmail(kind: "contact" | "speaking", fields: InquiryFields): RenderedEmail {
  const lines = Object.entries(fields)
    .filter(([, value]) => value !== "")
    .map(([label, value]) => `${label}: ${value}`);
  return {
    subject: kind === "speaking" ? `Speaking inquiry: ${fields.Organization || fields["Your name"] || "new"}` : `Website message from ${fields["Your name"] || "a visitor"}`,
    text: [`New ${kind === "speaking" ? "speaking inquiry" : "contact message"} from the website.`, "Reply to this email to answer them directly.", "", ...lines].join("\n"),
  };
}
