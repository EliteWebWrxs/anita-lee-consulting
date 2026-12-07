import Link from "next/link";
import { memberRoutes } from "@/lib/routes";

/**
 * Checkout success page body. Deliberately does NOTHING with the order: no
 * Stripe call, no database read or write, no polling, no session id in the
 * URL. Access is granted only by the verified Stripe webhook, which also
 * queues the access email. GA4 `purchase` is sent by the server, not here.
 */
export function PurchaseThanks() {
  return (
    <article>
      <h1>Thank you for your purchase</h1>
      <p role="status">Your payment went through. Your access is being set up now.</p>
      <p>
        Check your email in the next few minutes. We’ll send a link to sign in (or create your account) and get
        started. Stripe also emails your receipt.
      </p>
      <p>
        Already have an account? <Link href={memberRoutes.signIn(memberRoutes.dashboard())}>Sign in to your courses</Link>.
        If you paid with a different email, use the link in the email we send to add the purchase to your account.
      </p>
      <p>
        No email after 15 minutes? Check spam, then <Link href="/contact">contact us</Link>.
      </p>
    </article>
  );
}
