"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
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
  const result = await handleSignup(form, {
    ip: clientIp(await headers()),
    api: config ? createMailchimpApi(config) : null,
    resourceTag: async (slug) => {
      const resource = await fetchPublic<{ slug: string; mailchimpTag: string | null }>(FREE_RESOURCE_SIGNUP_QUERY, { slug });
      return resource ? (resource.mailchimpTag ?? "") : null;
    },
  });

  if (result.resourceSlug && result.delivered) {
    const ok = result.status === "done";
    redirect(ok ? routes.thanks(result.resourceSlug) : `${routes.thanks(result.resourceSlug)}?list=retry`);
  }
  return { status: result.status, message: result.message, errors: result.errors, reason: result.reason };
}
