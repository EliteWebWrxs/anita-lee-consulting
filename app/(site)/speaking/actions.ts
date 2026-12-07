"use server";

import { isEmail, readText } from "@/lib/forms/validate";

export type InquiryState = {
  status: "idle" | "invalid" | "not-connected";
  errors: Partial<Record<"name" | "email" | "message", string>>;
};

/**
 * Speaking inquiry (stub). Validates on the server; delivery to Anita
 * (Resend email, docs/integrations.md) is connected in phase 4, so nothing is
 * sent yet and the visitor is told so. analytics: `speaking_inquiry` hooks here.
 */
export async function submitSpeakingInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  if (readText(form, "website", 200) !== "") return { status: "not-connected", errors: {} }; // honeypot

  const name = readText(form, "name", 100);
  const email = readText(form, "email", 254);
  const message = readText(form, "message", 2000);

  const errors: InquiryState["errors"] = {};
  if (!name) errors.name = "Enter your name.";
  if (!isEmail(email)) errors.email = "Enter an email address like name@example.com.";
  if (!message) errors.message = "Tell us about your event.";
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  return { status: "not-connected", errors: {} };
}
