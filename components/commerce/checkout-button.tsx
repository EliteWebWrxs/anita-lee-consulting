"use client";

import { useActionState, useEffect, useState } from "react";
import { Needed } from "@/components/content/needed";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { offerItem, track } from "@/lib/analytics/events";
import { startCheckout, type CheckoutState } from "@/lib/stripe/actions";
import { FieldError } from "@/components/ui/label";

const MESSAGES: Record<Exclude<CheckoutState["status"], "idle" | "not-configured">, string> = {
  unavailable: "This isn’t available to buy right now.",
  error: "Checkout is unavailable right now. Please try again in a few minutes. Nothing was charged.",
};

/**
 * Buy button (docs/design-spec.md 4.13). Posts only an offer reference; the
 * server picks the price and redirects to Stripe's hosted Checkout.
 * analytics: begin_checkout on submit (client), purchase from the webhook (server).
 * Failures fire form_error { area: "checkout" }.
 */
export function CheckoutButton({
  offer,
  label,
  variant = "primary",
  errorMessage,
  className,
  itemName,
  priceDisplay,
}: {
  offer: string;
  label: string;
  /** For begin_checkout: the product name and displayed price (e.g. "$97"). */
  itemName: string;
  priceDisplay?: string | null;
  variant?: ButtonVariant;
  /** Page-specific wording for the error state (e.g. the challenge's). */
  errorMessage?: string;
  className?: string;
}) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(startCheckout, { status: "idle" });
  // New random id per mount: Stripe dedupes double clicks with it.
  const [attempt] = useState(() => crypto.randomUUID());

  useEffect(() => {
    if (state.status === "error" || state.status === "unavailable") track("form_error", { area: "checkout", error_code: state.status });
  }, [state]);

  return (
    <form
      action={action}
      className={className}
      onSubmit={() => {
        const item = offerItem(offer, itemName, priceDisplay);
        track("begin_checkout", { items: [item], ...(item.price ? { value: item.price, currency: "USD" as const } : {}) });
      }}
    >
      <input type="hidden" name="offer" value={offer} />
      <input type="hidden" name="attempt" value={attempt} />
      <Button type="submit" variant={variant} size="lg" loading={pending} loadingLabel="Opening secure checkout…" className="w-full">
        {label}
      </Button>
      {state.status === "not-configured" && (
        <div className="mt-3">
          <Needed>Stripe test keys in the environment</Needed>
        </div>
      )}
      {(state.status === "error" || state.status === "unavailable") && (
        <FieldError role="alert" className="mt-3">
          <Icon name="error" size={16} className="mt-0.5" />
          <span>{state.status === "error" ? (errorMessage ?? MESSAGES.error) : MESSAGES.unavailable}</span>
        </FieldError>
      )}
    </form>
  );
}
