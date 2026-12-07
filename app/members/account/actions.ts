"use server";

import { redirect } from "next/navigation";
import { readText } from "@/lib/forms/validate";
import { requireMember } from "@/lib/members/guards";
import { errorCode, logIntegration } from "@/lib/integrations/log";
import { memberRoutes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";
import { getStripe } from "@/lib/stripe/client";
import { createPortalUrl } from "@/lib/stripe/portal";

/** Members may update only their own display_name (RLS + column grant). */
export async function updateDisplayName(form: FormData) {
  const { supabase, viewer } = await requireMember(memberRoutes.account());
  const name = readText(form, "displayName", 80);
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: name === "" ? null : name })
    .eq("id", viewer.userId);
  redirect(`${memberRoutes.account()}?notice=${error ? "profile-error" : "profile-saved"}`);
}

/**
 * Stripe Customer Portal (receipts, payment methods, cancel if a
 * subscription exists). Uses the member's OWN customer id, read under RLS.
 */
export async function openBillingPortal() {
  const { supabase, viewer } = await requireMember(memberRoutes.account());
  const stripe = getStripe();
  if (!stripe) redirect(`${memberRoutes.account()}?notice=billing-unavailable`);

  const { data } = await supabase
    .from("customers")
    .select("stripe_customer_id")
    .eq("user_id", viewer.userId)
    .maybeSingle();
  if (!data?.stripe_customer_id) redirect(`${memberRoutes.account()}?notice=billing-none`);

  let url: string;
  try {
    url = await createPortalUrl(stripe, data.stripe_customer_id, absoluteUrl(memberRoutes.account()));
  } catch (error) {
    logIntegration("stripe.portal", { outcome: "failed", error: errorCode(error) }, "error");
    redirect(`${memberRoutes.account()}?notice=billing-unavailable`);
  }
  redirect(url);
}
