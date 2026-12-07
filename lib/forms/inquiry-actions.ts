"use server";

import { headers } from "next/headers";
import { createEmailSender, emailConfig } from "@/lib/email/client";
import { createMailchimpApi, mailchimpConfig } from "@/lib/mailchimp/client";
import { handleInquiry, type InquiryKind, type InquiryState } from "./inquiry";
import { INQUIRY_FIELDS } from "./inquiry-fields";
import { clientIp } from "./spam";

async function submit(kind: InquiryKind, form: FormData): Promise<InquiryState> {
  const email = emailConfig();
  const mailchimp = mailchimpConfig();
  const state = await handleInquiry(kind, form, {
    ip: clientIp(await headers()),
    send: email ? createEmailSender(email) : null,
    inbox: email?.inbox ?? null,
    mailchimp: mailchimp ? createMailchimpApi(mailchimp) : null,
  });
  if (state.status === "sent") return state;
  const values: Record<string, string> = {};
  for (const field of [...INQUIRY_FIELDS[kind].map((f) => f.name), "marketingConsent"]) {
    const value = form.get(field);
    if (typeof value === "string") values[field] = value.slice(0, 4000);
  }
  return { ...state, values };
}

/** analytics: generate_lead / speaking_inquiry fires on the client when status is "sent". */
export async function submitSpeakingInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  return submit("speaking", form);
}

/** analytics: generate_lead { form: "contact" } fires on the client when status is "sent". */
export async function submitContactMessage(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  return submit("contact", form);
}
