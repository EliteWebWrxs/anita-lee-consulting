"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readGaIds } from "@/lib/analytics/ga-cookies";
import { errorCode, logIntegration } from "@/lib/integrations/log";
import { getSessionState } from "@/lib/members/access";
import { SITE_URL } from "@/lib/site";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { parseOfferRef } from "./catalog";
import { createCheckoutSession, OfferUnavailableError } from "./checkout";
import { getStripe } from "./client";
import { resolveOffer } from "./prices";
import { allowPromotionCodes } from "./settings";

export type CheckoutState = { status: "idle" | "not-configured" | "unavailable" | "error" };

const ATTEMPT_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Buy button -> hosted Stripe Checkout. The form sends only an offer
 * reference ("course:<slug>", "challenge:vip", "product:<key>") and a random
 * attempt id; the price is looked up on the server. analytics: begin_checkout
 * fires on the client when this is submitted.
 */
export async function startCheckout(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const ref = parseOfferRef(form.get("offer"));
  const attempt = form.get("attempt");
  if (!ref || typeof attempt !== "string" || !ATTEMPT_PATTERN.test(attempt)) return { status: "unavailable" };

  const stripe = getStripe();
  if (!stripe) return { status: "not-configured" };

  let url: string;
  try {
    const offer = await resolveOffer(ref);
    if (!offer) return { status: "unavailable" };

    const supabase = await createSupabaseServerClient();
    const session = await getSessionState(supabase);
    let buyer = null;
    if (session.status === "signed-in" && supabase) {
      const { data } = await supabase
        .from("customers")
        .select("stripe_customer_id")
        .eq("user_id", session.viewer.userId)
        .maybeSingle();
      buyer = { userId: session.viewer.userId, email: session.viewer.email, stripeCustomerId: data?.stripe_customer_id ?? null };
    }

    const cookieStore = await cookies();
    const ga = readGaIds((name) => cookieStore.get(name)?.value, process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID);

    url = await createCheckoutSession(
      { offer, buyer, ga, siteUrl: SITE_URL, attemptId: attempt, allowPromotionCodes: allowPromotionCodes() },
      stripe,
    );
    logIntegration("stripe.checkout", { offer: ref.kind, signed_in: Boolean(buyer), outcome: "created" });
  } catch (error) {
    logIntegration("stripe.checkout", { offer: ref.kind, outcome: "failed", error: errorCode(error) }, "error");
    return { status: error instanceof OfferUnavailableError ? "unavailable" : "error" };
  }
  redirect(url);
}
