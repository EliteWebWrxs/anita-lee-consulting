import type Stripe from "stripe";
import type { GaIds } from "@/lib/analytics/ga-cookies";
import { PURCHASE_THANKS_SLUG, routes } from "@/lib/routes";
import { offerRefValue } from "./catalog";
import type { ResolvedOffer } from "./prices";

/**
 * Builds and creates a hosted Checkout Session. Card data never touches our
 * server. The price comes from the server-side offer lookup, never the form.
 * Access is NOT granted here or on the success page: only the verified
 * webhook grants (lib/stripe/webhook.ts).
 */
export type CheckoutBuyer = { userId: string; email: string | null; stripeCustomerId: string | null } | null;

export type CheckoutInput = {
  offer: ResolvedOffer;
  buyer: CheckoutBuyer;
  ga: GaIds;
  siteUrl: string;
  /** Random per form render: a double click can't create two sessions. */
  attemptId: string;
  allowPromotionCodes: boolean;
};

export type CheckoutStripe = {
  prices: { retrieve(id: string): Promise<Pick<Stripe.Price, "id" | "active" | "type">> };
  checkout: {
    sessions: {
      create(params: Stripe.Checkout.SessionCreateParams, options?: { idempotencyKey?: string }): Promise<Pick<Stripe.Checkout.Session, "id" | "url">>;
    };
  };
};

export class OfferUnavailableError extends Error {
  constructor() {
    super("Price is inactive");
    this.name = "OfferUnavailableError";
  }
}

export const CHECKOUT_METADATA_SOURCE = "alc-site";

export function buildCheckoutParams(
  input: CheckoutInput,
  mode: "payment" | "subscription",
): Stripe.Checkout.SessionCreateParams {
  const { offer, buyer, ga, siteUrl } = input;
  const courseKey = offer.ref.kind === "course" ? (offer.grants[0]?.key ?? "") : "";
  const metadata: Record<string, string> = {
    source: CHECKOUT_METADATA_SOURCE,
    offer: offerRefValue(offer.ref),
    course_key: courseKey,
    entitlement_keys: offer.grants.map((g) => g.key).join(",").slice(0, 500),
    ga_client_id: ga.clientId ?? "",
    ga_session_id: ga.sessionId ?? "",
  };
  const successPath = routes.thanks(PURCHASE_THANKS_SLUG);

  const params: Stripe.Checkout.SessionCreateParams = {
    mode,
    line_items: [{ price: offer.priceId, quantity: 1 }],
    success_url: new URL(successPath, siteUrl).toString(),
    cancel_url: new URL(offer.cancelPath, siteUrl).toString(),
    metadata,
    // Shows Stripe's marketing-consent checkbox where it is allowed; read back
    // as session.consent.promotions by the Mailchimp buyer job.
    consent_collection: { promotions: "auto" },
    allow_promotion_codes: input.allowPromotionCodes || undefined,
  };

  if (buyer) params.client_reference_id = buyer.userId;
  if (buyer?.stripeCustomerId) {
    params.customer = buyer.stripeCustomerId;
  } else if (buyer?.email) {
    params.customer_email = buyer.email;
  }

  if (mode === "payment") {
    // A Customer is needed for the Billing Portal; an invoice makes the
    // purchase show up there.
    if (!buyer?.stripeCustomerId) params.customer_creation = "always";
    params.invoice_creation = { enabled: true };
    params.payment_intent_data = { metadata };
  } else {
    params.subscription_data = { metadata };
  }
  return params;
}

export async function createCheckoutSession(input: CheckoutInput, stripe: CheckoutStripe): Promise<string> {
  const price = await stripe.prices.retrieve(input.offer.priceId);
  if (!price.active) throw new OfferUnavailableError();
  const mode = price.type === "recurring" ? "subscription" : "payment";
  const session = await stripe.checkout.sessions.create(buildCheckoutParams(input, mode), {
    idempotencyKey: `checkout:${input.attemptId}:${offerRefValue(input.offer.ref)}`,
  });
  if (!session.url) throw new Error("checkout_session_without_url");
  return session.url;
}
