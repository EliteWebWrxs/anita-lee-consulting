"use client";

import { useActionState, useState } from "react";
import { startCheckout, type CheckoutState } from "@/lib/stripe/actions";

const MESSAGES: Record<Exclude<CheckoutState["status"], "idle">, string> = {
  "not-configured": "Checkout isn’t connected yet. [NEEDED: Stripe keys in the environment]",
  unavailable: "This isn’t available to buy right now.",
  error: "Checkout is unavailable right now. Please try again in a few minutes. Nothing was charged.",
};

/**
 * Buy button. Posts only an offer reference; the server picks the price and
 * redirects to Stripe's hosted Checkout. Unstyled.
 * analytics: begin_checkout on submit (client), purchase from the webhook (server).
 */
export function CheckoutButton({ offer, label }: { offer: string; label: string }) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(startCheckout, { status: "idle" });
  // New random id per mount: Stripe dedupes double clicks with it.
  const [attempt] = useState(() => crypto.randomUUID());

  return (
    <form action={action}>
      <input type="hidden" name="offer" value={offer} />
      <input type="hidden" name="attempt" value={attempt} />
      <button type="submit" disabled={pending}>
        {pending ? "Opening secure checkout…" : label}
      </button>
      {state.status !== "idle" && <p role="alert">{MESSAGES[state.status]}</p>}
    </form>
  );
}
