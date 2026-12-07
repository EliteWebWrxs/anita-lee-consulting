"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { createEmailSender, emailConfig } from "@/lib/email/client";
import { resourceResultLines } from "@/lib/forms/resource-result";
import { fetchPublic } from "@/lib/content/fetch";
import { FREE_RESOURCE_SIGNUP_QUERY } from "@/lib/content/queries";
import { clientIp } from "@/lib/forms/spam";
import { routes } from "@/lib/routes";
import { createMailchimpApi, mailchimpConfig } from "./client";
import { handleSignup, type SignupState } from "./signup";

/**
 * Signup server action for every placement. Resource landing pages redirect
 * to /thanks/<slug>, which delivers the resource immediately; if Mailchimp
 * failed, the thanks page says the email list step didn't go through.
 * analytics: generate_lead fires on the client when status is "done".
 */
export async function subscribe(_prev: SignupState, form: FormData): Promise<SignupState> {
  const config = mailchimpConfig();
  const email = emailConfig();
  const result = await handleSignup(form, {
    ip: clientIp(await headers()),
    api: config ? createMailchimpApi(config) : null,
    notifyResource: async (input) => {
      if (!email?.inbox) throw new Error("not_configured");
      const resource = input.result?.kind === "quiz" ? "Practice ownership readiness quiz" : input.result?.kind === "calculator" ? "MedSpa profit calculator" : input.resourceSlug ?? "Free resource";
      const fingerprint = createHash("sha256").update(JSON.stringify(input)).digest("hex");
      await createEmailSender(email)({
        to: email.inbox,
        replyTo: input.email,
        subject: `Resource follow-up: ${resource}`,
        text: ["A visitor requested resource follow-up from the website.", "", `Name: ${input.firstName ?? "Not supplied"}`, `Email: ${input.email}`, `Resource: ${resource}`, "", ...(input.result ? resourceResultLines(input.result) : ["Requested the free resource."])].join("\n"),
        idempotencyKey: `resource-${fingerprint}`,
        category: "resource-followup",
      });
    },
    resourceTag: async (slug) => {
      const resource = await fetchPublic<{ slug: string; mailchimpTag: string | null }>(FREE_RESOURCE_SIGNUP_QUERY, { slug });
      return resource ? (resource.mailchimpTag ?? "") : null;
    },
  });

  if (result.resourceSlug && result.delivered) {
    const ok = result.status === "done";
    const query = new URLSearchParams();
    if (!ok) query.set("list", "retry");
    if (result.notificationFailed) query.set("notification", "retry");
    redirect(`${routes.thanks(result.resourceSlug)}${query.size ? `?${query}` : ""}`);
  }
  if (result.notificationFailed && result.status === "done") return { status: "error", message: "Your email signup was received, but we couldn't send your results to Anita. Please try again or email info@anitaleeconsulting.com." };
  return { status: result.status, message: result.message, errors: result.errors, reason: result.reason };
}
