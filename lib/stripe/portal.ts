import type Stripe from "stripe";

/** Customer Portal session for a member's own Stripe customer (receipts, payment methods). */
export async function createPortalUrl(
  stripe: { billingPortal: { sessions: { create(params: Stripe.BillingPortal.SessionCreateParams): Promise<{ url: string }> } } },
  customerId: string,
  returnUrl: string,
): Promise<string> {
  const session = await stripe.billingPortal.sessions.create({ customer: customerId, return_url: returnUrl });
  return session.url;
}
