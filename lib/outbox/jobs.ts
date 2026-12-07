import type Stripe from "stripe";
import type { MpEvent } from "@/lib/analytics/measurement-protocol";
import type { EmailConfig, EmailSender } from "@/lib/email/client";
import { EmailSendError } from "@/lib/email/client";
import { accessInviteEmail, accessReadyEmail, adminFlagEmail, paymentFailedEmail } from "@/lib/email/templates";
import type { MailchimpApi } from "@/lib/mailchimp/client";
import { tagContact } from "@/lib/mailchimp/contacts";
import { buyerTags, refundTags } from "@/lib/mailchimp/tags";
import { memberRoutes } from "@/lib/routes";
import { CHALLENGE, parseOfferRef, type Grant } from "@/lib/stripe/catalog";
import type { AppSupabaseClient } from "@/lib/supabase/types";

/**
 * One handler per outbox kind. Each is idempotent: a job may run more than
 * once (lease expiry, crash after send). Handlers return "done", or
 * { defer } when a provider isn't configured (re-queued without burning an
 * attempt). Throwing = retry with back-off.
 */
export type JobOutcome = "done" | { defer: string };

export type JobDeps = {
  db: AppSupabaseClient;
  stripe: {
    checkout: {
      sessions: {
        retrieve(id: string): Promise<Pick<Stripe.Checkout.Session, "id" | "metadata" | "consent">>;
        listLineItems(id: string, params?: { limit?: number }): Promise<{ data: Pick<Stripe.LineItem, "description">[] }>;
      };
    };
  } | null;
  email: { send: EmailSender; config: EmailConfig } | null;
  mailchimp: MailchimpApi | null;
  ga: ((input: { clientId: string; sessionId?: string | null; events: MpEvent[] }) => Promise<void>) | null;
  describeGrantKeys(keys: string[]): Promise<Grant[]>;
  siteUrl: string;
};

export const CLAIM_TOKEN_DAYS = 14;

type OrderRow = {
  id: string;
  email: string;
  user_id: string | null;
  status: string;
  checkout_session_id: string;
  payment_intent_id: string | null;
  amount_total: number;
  currency: string;
};

const ORDER_FIELDS = "id, email, user_id, status, checkout_session_id, payment_intent_id, amount_total, currency";

async function loadOrder(db: AppSupabaseClient, orderId: string): Promise<OrderRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  const { data, error } = await db.from("orders").select(ORDER_FIELDS).eq("id", orderId).maybeSingle();
  if (error) throw new Error(`orders_read:${error.code ?? "db"}`);
  return (data as OrderRow | null) ?? null;
}

async function loadEntitlements(db: AppSupabaseClient, orderId: string) {
  const { data, error } = await db.from("entitlements").select("course_key, user_id, revoked_at").eq("order_id", orderId);
  if (error) throw new Error(`entitlements_read:${error.code ?? "db"}`);
  return data ?? [];
}

export function formatMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
}

const url = (deps: JobDeps, path: string) => new URL(path, deps.siteUrl).toString();

async function send(deps: JobDeps, message: Parameters<EmailSender>[0]): Promise<void> {
  try {
    await deps.email!.send(message);
  } catch (error) {
    // Same idempotency key, different body: the earlier attempt was delivered.
    if (error instanceof EmailSendError && error.code === "invalid_idempotent_request") return;
    throw error;
  }
}

/** Access email: "ready" for resolved buyers; invite + claim link for pending ones. */
export async function emailAccess(ref: string, deps: JobDeps): Promise<JobOutcome> {
  if (!deps.email) return { defer: "email_not_configured" };
  const order = await loadOrder(deps.db, ref);
  if (!order || !["paid", "partially_refunded"].includes(order.status)) return "done";
  const live = (await loadEntitlements(deps.db, order.id)).filter((e) => e.revoked_at === null);
  if (live.length === 0) return "done";

  const items = (await deps.describeGrantKeys(live.map((e) => e.course_key))).map((g) => g.name);
  const amount = order.amount_total > 0 ? formatMoney(order.amount_total, order.currency) : null;
  const pending = live.some((e) => e.user_id === null);

  let rendered;
  if (!pending) {
    rendered = accessReadyEmail({ items, amount, signInUrl: url(deps, memberRoutes.signIn(memberRoutes.dashboard())) });
  } else {
    const next = memberRoutes.dashboard();
    let link = await deps.db.auth.admin.generateLink({ type: "invite", email: order.email });
    let type: "invite" | "magiclink" = "invite";
    if (link.error) {
      // Already has an (unconfirmed) account: a magic link confirms the email on use.
      link = await deps.db.auth.admin.generateLink({ type: "magiclink", email: order.email });
      type = "magiclink";
    }
    const hashed = link.data?.properties?.hashed_token;
    if (link.error || !hashed) throw new Error("generate_link_failed");
    const setupUrl = url(deps, `/auth/confirm?token_hash=${encodeURIComponent(hashed)}&type=${type}&next=${encodeURIComponent(next)}`);

    const { data: token, error } = await deps.db.rpc("issue_claim_token", { p_order_id: order.id, p_ttl: `${CLAIM_TOKEN_DAYS} days` });
    if (error || typeof token !== "string") throw new Error("issue_claim_token_failed");
    rendered = accessInviteEmail({ items, amount, setupUrl, claimUrl: url(deps, memberRoutes.claim(token)), claimDays: CLAIM_TOKEN_DAYS });
  }

  await send(deps, { to: order.email, ...rendered, idempotencyKey: `email_access/${order.id}`, category: "access" });
  return "done";
}

function retryPath(metadataOffer: string | undefined): string {
  const ref = parseOfferRef(metadataOffer);
  if (ref?.kind === "course") return `/courses/${ref.slug}`;
  if (ref?.kind === "challenge") return `/${CHALLENGE.slug}`;
  return "/resources";
}

export async function emailPaymentFailed(ref: string, deps: JobDeps): Promise<JobOutcome> {
  if (!deps.email) return { defer: "email_not_configured" };
  if (!deps.stripe) return { defer: "stripe_not_configured" };
  const order = await loadOrder(deps.db, ref);
  if (!order || order.status !== "failed") return "done";
  const session = await deps.stripe.checkout.sessions.retrieve(order.checkout_session_id);
  const lineItems = await deps.stripe.checkout.sessions.listLineItems(order.checkout_session_id, { limit: 20 });
  const rendered = paymentFailedEmail({
    items: lineItems.data.map((item) => item.description ?? "Your order"),
    retryUrl: url(deps, retryPath(session.metadata?.offer)),
  });
  await send(deps, { to: order.email, ...rendered, idempotencyKey: `email_payment_failed/${order.id}`, category: "payment_failed" });
  return "done";
}

/** Buyer tags (purchase) or refund tags ("refund:<order id>"). Consent rules in lib/mailchimp/contacts.ts. */
export async function mailchimpTag(ref: string, deps: JobDeps): Promise<JobOutcome> {
  if (!deps.mailchimp) return { defer: "mailchimp_not_configured" };
  const isRefund = ref.startsWith("refund:");
  const order = await loadOrder(deps.db, isRefund ? ref.slice("refund:".length) : ref);
  if (!order) return "done";
  const keys = (await loadEntitlements(deps.db, order.id)).map((e) => e.course_key);
  if (keys.length === 0) return "done";
  const grants = await deps.describeGrantKeys(keys);

  let consented = false;
  if (!isRefund && deps.stripe) {
    const session = await deps.stripe.checkout.sessions.retrieve(order.checkout_session_id);
    consented = session.consent?.promotions === "opt_in";
  }
  await tagContact(deps.mailchimp, {
    email: order.email,
    tags: isRefund ? refundTags(grants) : buyerTags(grants),
    consented,
  });
  return "done";
}

async function gaIds(deps: JobDeps, sessionId: string) {
  const session = await deps.stripe!.checkout.sessions.retrieve(sessionId);
  const clientId = session.metadata?.ga_client_id || null;
  return { clientId, sessionId: session.metadata?.ga_session_id || null };
}

async function alreadySent(db: AppSupabaseClient, key: string): Promise<boolean> {
  const { data, error } = await db.from("analytics_sent").select("event_key").eq("event_key", key).maybeSingle();
  if (error) throw new Error(`analytics_read:${error.code ?? "db"}`);
  return data !== null;
}

async function markSent(db: AppSupabaseClient, key: string): Promise<void> {
  const { error } = await db.from("analytics_sent").upsert({ event_key: key }, { onConflict: "event_key", ignoreDuplicates: true });
  if (error) throw new Error(`analytics_write:${error.code ?? "db"}`);
}

/**
 * GA4 purchase via Measurement Protocol. No GA client id (no analytics
 * consent) = not sent, per the analytics plan's safer default.
 */
export async function ga4Purchase(ref: string, deps: JobDeps): Promise<JobOutcome> {
  if (!deps.ga) return { defer: "ga4_not_configured" };
  if (!deps.stripe) return { defer: "stripe_not_configured" };
  const order = await loadOrder(deps.db, ref);
  if (!order) return "done";
  const key = `purchase:${order.payment_intent_id ?? order.checkout_session_id}`;
  if (await alreadySent(deps.db, key)) return "done";
  const ids = await gaIds(deps, order.checkout_session_id);
  if (!ids.clientId) return "done";

  const grants = await deps.describeGrantKeys((await loadEntitlements(deps.db, order.id)).map((e) => e.course_key));
  await deps.ga({
    clientId: ids.clientId,
    sessionId: ids.sessionId,
    events: [
      {
        name: "purchase",
        params: {
          transaction_id: order.payment_intent_id ?? order.checkout_session_id,
          value: order.amount_total / 100,
          currency: order.currency.toUpperCase(),
          items: grants.map((g) => ({ item_id: g.key, item_name: g.name, item_category: g.kind, quantity: 1 })),
        },
      },
    ],
  });
  await markSent(deps.db, key);
  return "done";
}

/** GA4 refund. ref = "<order id>:<cumulative refunded cents>"; sends only the new part. */
export async function ga4Refund(ref: string, deps: JobDeps): Promise<JobOutcome> {
  if (!deps.ga) return { defer: "ga4_not_configured" };
  if (!deps.stripe) return { defer: "stripe_not_configured" };
  const [orderId, cumulativeRaw] = ref.split(":");
  const cumulative = Number(cumulativeRaw);
  const order = await loadOrder(deps.db, orderId ?? "");
  if (!order || !Number.isInteger(cumulative) || cumulative <= 0) return "done";
  const txn = order.payment_intent_id ?? order.checkout_session_id;
  const key = `refund:${txn}:${cumulative}`;
  if (await alreadySent(deps.db, key)) return "done";

  const { data: previous, error } = await deps.db.from("analytics_sent").select("event_key").like("event_key", `refund:${txn}:%`);
  if (error) throw new Error(`analytics_read:${error.code ?? "db"}`);
  const before = Math.max(0, ...(previous ?? []).map((row) => Number(row.event_key.split(":").pop())).filter((n) => n < cumulative));
  const delta = cumulative - before;
  const ids = await gaIds(deps, order.checkout_session_id);
  if (!ids.clientId || delta <= 0) {
    await markSent(deps.db, key);
    return "done";
  }
  await deps.ga({
    clientId: ids.clientId,
    sessionId: ids.sessionId,
    events: [{ name: "refund", params: { transaction_id: txn, value: delta / 100, currency: order.currency.toUpperCase() } }],
  });
  await markSent(deps.db, key);
  return "done";
}

/** Tells Anita something needs a decision (partial refund, dispute, payment failure). No personal data in the email. */
export async function adminFlag(ref: string, deps: JobDeps): Promise<JobOutcome> {
  if (!deps.email?.config.adminInbox) return { defer: "admin_inbox_not_configured" };
  const rendered = adminFlagEmail({ ref, adminUrl: url(deps, memberRoutes.admin()) });
  await send(deps, { to: deps.email.config.adminInbox, ...rendered, idempotencyKey: `admin_flag/${ref}`, category: "admin_flag" });
  return "done";
}
