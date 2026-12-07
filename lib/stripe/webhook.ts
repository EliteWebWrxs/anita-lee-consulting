import type Stripe from "stripe";
import { errorCode, logIntegration } from "@/lib/integrations/log";
import type { AppSupabaseClient } from "@/lib/supabase/types";
import type { Grant } from "./catalog";
import { CHECKOUT_METADATA_SOURCE } from "./checkout";

/**
 * Stripe webhook processing (docs/backend.md section 5). The ONLY place
 * access is granted or revoked for purchases.
 *
 *  1. stripe_event_begin(evt): false = already processed -> no-op (200).
 *  2. Re-fetch the object from Stripe (events can arrive out of order or
 *     stale) and call ONE service-role RPC; each is a single transaction that
 *     also queues side effects in the outbox.
 *  3. stripe_event_finish(evt, processed | ignored). On any error:
 *     finish(failed) and rethrow so the route returns 500 and Stripe retries.
 *     Every RPC is idempotent, so a retry is safe.
 */
export const HANDLED_EVENTS = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "charge.refunded",
  "charge.dispute.created",
  "charge.dispute.closed",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.payment_failed",
] as const;

export type WebhookStripe = {
  checkout: {
    sessions: {
      retrieve(id: string): Promise<Stripe.Checkout.Session>;
      listLineItems(id: string, params?: { limit?: number }): Promise<{ data: Stripe.LineItem[]; has_more: boolean }>;
      list(params: { payment_intent: string; limit?: number }): Promise<{ data: Stripe.Checkout.Session[] }>;
    };
  };
  charges: { retrieve(id: string): Promise<Stripe.Charge> };
  disputes: { retrieve(id: string): Promise<Stripe.Dispute> };
  subscriptions: { retrieve(id: string): Promise<Stripe.Subscription> };
};

export type WebhookDeps = {
  stripe: WebhookStripe;
  db: AppSupabaseClient;
  resolvePriceGrants(priceIds: string[]): Promise<{ grants: Map<string, Grant[]>; unmapped: string[] }>;
  /** Days of access after a subscription period ends while payment is retried. [NEEDED: Anita] */
  graceDays: number;
};

export type WebhookOutcome = "processed" | "ignored" | "duplicate";

export class WebhookProcessingError extends Error {
  constructor(public readonly code: string) {
    super(code);
    this.name = "WebhookProcessingError";
  }
}

const idOf = (value: string | { id: string } | null | undefined): string | null =>
  typeof value === "string" ? value : (value?.id ?? null);

function objectId(event: Stripe.Event): string | null {
  const object = (event.data as { object?: { id?: unknown } }).object;
  return typeof object?.id === "string" ? object.id : null;
}

async function rpcOrThrow<T>(promise: PromiseLike<{ data: T; error: { message?: string; code?: string } | null }>, code: string): Promise<T> {
  const { data, error } = await promise;
  if (error) throw new WebhookProcessingError(`${code}:${error.code ?? "db"}`);
  return data;
}

export async function processStripeEvent(event: Stripe.Event, deps: WebhookDeps): Promise<WebhookOutcome> {
  const begin = await rpcOrThrow(
    deps.db.rpc("stripe_event_begin", {
      p_event_id: event.id,
      p_type: event.type,
      p_object_id: objectId(event),
      p_livemode: event.livemode,
    }),
    "event_begin",
  );
  if (begin !== true) return "duplicate";

  let outcome: "processed" | "ignored";
  try {
    outcome = await dispatch(event, deps);
  } catch (error) {
    const code = error instanceof WebhookProcessingError ? error.code : errorCode(error);
    await deps.db.rpc("stripe_event_finish", { p_event_id: event.id, p_status: "failed", p_error_code: code });
    throw error;
  }
  await rpcOrThrow(deps.db.rpc("stripe_event_finish", { p_event_id: event.id, p_status: outcome }), "event_finish");
  return outcome;
}

async function dispatch(event: Stripe.Event, deps: WebhookDeps): Promise<"processed" | "ignored"> {
  const id = objectId(event);
  if (!id) return "ignored";
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      return fulfil(id, null, deps);
    case "checkout.session.async_payment_failed":
      return fulfil(id, "failed", deps);
    case "charge.refunded":
      return refund(id, deps);
    case "charge.dispute.created":
    case "charge.dispute.closed":
      return dispute(id, deps);
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      return subscription(id, deps);
    case "invoice.payment_failed":
      // No access change: Stripe retries the card and sends its own emails;
      // subscription status changes arrive as customer.subscription.updated.
      await queue(deps.db, "admin_flag", `invoice_payment_failed:${id}`);
      return "processed";
    default:
      return "ignored";
  }
}

async function queue(db: AppSupabaseClient, kind: "admin_flag" | "mailchimp_tag", ref: string): Promise<void> {
  const { error } = await db.from("outbox").upsert({ kind, ref }, { onConflict: "kind,ref", ignoreDuplicates: true });
  if (error) throw new WebhookProcessingError(`outbox_insert:${error.code ?? "db"}`);
}

function periodEnd(sub: Stripe.Subscription): Date | null {
  const ends = sub.items.data.map((item) => item.current_period_end).filter((n): n is number => typeof n === "number");
  return ends.length > 0 ? new Date(Math.max(...ends) * 1000) : null;
}

const PAYMENT_STATUSES = ["paid", "unpaid", "no_payment_required"] as const;

async function fulfil(sessionId: string, forcedStatus: "failed" | null, deps: WebhookDeps): Promise<"processed" | "ignored"> {
  const session = await deps.stripe.checkout.sessions.retrieve(sessionId);
  const mode = session.mode === "payment" ? "payment" : session.mode === "subscription" ? "subscription" : null;
  if (!mode) return "ignored";

  const lineItems = await deps.stripe.checkout.sessions.listLineItems(sessionId, { limit: 100 });
  if (lineItems.has_more) throw new WebhookProcessingError("too_many_line_items");
  const priceIds = lineItems.data.map((item) => item.price?.id).filter((p): p is string => typeof p === "string");

  const { grants, unmapped } = await deps.resolvePriceGrants(priceIds);
  const ours = session.metadata?.source === CHECKOUT_METADATA_SOURCE;
  if (grants.size === 0 && !ours) {
    // Not a site checkout (e.g. a Payment Link for a physical product): nothing to grant.
    logIntegration("stripe.webhook", { session: session.id, outcome: "ignored_foreign_session" });
    return "ignored";
  }
  if (unmapped.length > 0) {
    // Return 500 so Stripe retries (up to 3 days) while the price is fixed in Sanity / env.
    throw new WebhookProcessingError("unmapped_price");
  }
  const courseKeys = [...new Set([...grants.values()].flat().map((g) => g.key))];

  const email = session.customer_details?.email ?? session.customer_email;
  if (!email) throw new WebhookProcessingError("missing_email");

  const paymentStatus = forcedStatus ?? PAYMENT_STATUSES.find((status) => status === session.payment_status);
  if (!paymentStatus) throw new WebhookProcessingError("unknown_payment_status");
  let accessUntil: string | null = null;
  const subscriptionId = idOf(session.subscription);
  if (mode === "subscription" && subscriptionId) {
    const sub = await deps.stripe.subscriptions.retrieve(subscriptionId);
    const end = periodEnd(sub);
    if (end) accessUntil = new Date(end.getTime() + deps.graceDays * 86_400_000).toISOString();
  }

  const result = await rpcOrThrow(
    deps.db.rpc("fulfill_checkout", {
      p_checkout_session_id: session.id,
      p_email: email,
      p_mode: mode,
      p_payment_status: paymentStatus,
      p_amount_total: session.amount_total ?? 0,
      p_currency: session.currency ?? "usd",
      p_course_keys: courseKeys,
      p_payment_intent_id: idOf(session.payment_intent),
      p_subscription_id: subscriptionId,
      p_stripe_customer_id: idOf(session.customer),
      p_client_reference_id: session.client_reference_id,
      p_plan_installments: null,
      p_access_until: accessUntil,
    }),
    "fulfill_checkout",
  );
  const summary = (result ?? {}) as { order_id?: string; granted?: boolean; pending?: boolean };
  logIntegration("stripe.webhook", {
    session: session.id,
    order: summary.order_id ?? null,
    granted: summary.granted ?? false,
    pending: summary.pending ?? false,
    payment_status: paymentStatus,
  });
  return "processed";
}

/** The Checkout Session behind a PaymentIntent (one-time purchases only). */
async function sessionForPaymentIntent(paymentIntentId: string, deps: WebhookDeps): Promise<Stripe.Checkout.Session | null> {
  const list = await deps.stripe.checkout.sessions.list({ payment_intent: paymentIntentId, limit: 1 });
  return list.data[0] ?? null;
}

async function refund(chargeId: string, deps: WebhookDeps): Promise<"processed" | "ignored"> {
  const charge = await deps.stripe.charges.retrieve(chargeId);
  const paymentIntentId = idOf(charge.payment_intent);
  if (!paymentIntentId || charge.amount_refunded <= 0) return "ignored";

  const session = await sessionForPaymentIntent(paymentIntentId, deps);
  if (!session) {
    // Subscription invoice refunds have no Checkout Session: Anita decides in admin.
    await queue(deps.db, "admin_flag", `refund_without_session:${charge.id}`);
    return "ignored";
  }
  const email = session.customer_details?.email ?? session.customer_email ?? charge.billing_details?.email;
  if (!email) throw new WebhookProcessingError("missing_email");

  const result = (await rpcOrThrow(
    deps.db.rpc("record_refund", {
      p_checkout_session_id: session.id,
      p_payment_intent_id: paymentIntentId,
      p_email: email,
      p_currency: charge.currency,
      p_amount: charge.amount,
      p_amount_refunded: charge.amount_refunded,
    }),
    "record_refund",
  )) as { order_id?: string; full_refund?: boolean; revoked?: number } | null;

  if (result?.full_refund && result.order_id) await queue(deps.db, "mailchimp_tag", `refund:${result.order_id}`);
  logIntegration("stripe.webhook", {
    charge: charge.id,
    order: result?.order_id ?? null,
    full_refund: result?.full_refund ?? false,
    revoked: result?.revoked ?? 0,
  });
  return "processed";
}

/** Fresh dispute status -> record_dispute status. Anything still in progress keeps access suspended. */
export function disputeOutcome(status: Stripe.Dispute.Status): "open" | "won" | "lost" {
  if (status === "lost") return "lost";
  if (status === "won" || status === "warning_closed" || status === "prevented") return "won";
  return "open";
}

async function dispute(disputeId: string, deps: WebhookDeps): Promise<"processed" | "ignored"> {
  const fresh = await deps.stripe.disputes.retrieve(disputeId);
  let paymentIntentId = idOf(fresh.payment_intent);
  if (!paymentIntentId) {
    const charge = await deps.stripe.charges.retrieve(idOf(fresh.charge) ?? "");
    paymentIntentId = idOf(charge.payment_intent);
  }
  if (!paymentIntentId) return "ignored";

  const session = await sessionForPaymentIntent(paymentIntentId, deps);
  if (!session) {
    await queue(deps.db, "admin_flag", `dispute_without_session:${fresh.id}`);
    return "ignored";
  }
  const email = session.customer_details?.email ?? session.customer_email;
  if (!email) throw new WebhookProcessingError("missing_email");

  const status = disputeOutcome(fresh.status);
  const result = (await rpcOrThrow(
    deps.db.rpc("record_dispute", {
      p_checkout_session_id: session.id,
      p_payment_intent_id: paymentIntentId,
      p_email: email,
      p_currency: fresh.currency,
      p_amount: fresh.amount,
      p_dispute_status: status,
    }),
    "record_dispute",
  )) as { order_id?: string; revoked?: number } | null;
  logIntegration("stripe.webhook", { dispute: fresh.id, order: result?.order_id ?? null, status, revoked: result?.revoked ?? 0 });
  return "processed";
}

const SUBSCRIPTION_STATUSES = new Set([
  "incomplete",
  "incomplete_expired",
  "trialing",
  "active",
  "past_due",
  "canceled",
  "unpaid",
  "paused",
]);

async function subscription(subscriptionId: string, deps: WebhookDeps): Promise<"processed" | "ignored"> {
  const sub = await deps.stripe.subscriptions.retrieve(subscriptionId);
  const end = periodEnd(sub);
  if (!SUBSCRIPTION_STATUSES.has(sub.status) || !end) return "ignored";
  const result = (await rpcOrThrow(
    deps.db.rpc("sync_subscription", {
      p_subscription_id: sub.id,
      p_status: sub.status as "active",
      p_current_period_end: end.toISOString(),
      p_cancel_at_period_end: sub.cancel_at_period_end,
      p_installments_paid: null,
      p_grace_days: deps.graceDays,
    }),
    "sync_subscription",
  )) as { found?: boolean; changed?: number } | null;
  logIntegration("stripe.webhook", { subscription: sub.id, status: sub.status, found: result?.found ?? false, changed: result?.changed ?? 0 });
  return "processed";
}
