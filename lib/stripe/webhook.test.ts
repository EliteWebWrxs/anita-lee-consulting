import Stripe from "stripe";
import { describe, expect, it, vi } from "vitest";
import { fakeSupabase } from "@/lib/integrations/fake-supabase";
import { challengeGrants, courseGrant, type Grant } from "./catalog";
import { disputeOutcome, processStripeEvent, type WebhookDeps, type WebhookStripe } from "./webhook";
import { handleStripeWebhook } from "./webhook-route";

// A real SDK instance is used ONLY for local signature maths. No request is sent.
const stripe = new Stripe("sk_test_unit_tests_only");
const SECRET = "whsec_unit_test_secret";
const USER_ID = "4f0c1c2e-6d0a-4e43-9a39-0a5b7e1f3c21";
const ORDER_ID = "8a6f2a46-0d3f-4b0c-a1f9-3c7e2b9d1e10";

function event(type: string, objectId: string, id = "evt_test_1"): Stripe.Event {
  return { id, type, livemode: false, data: { object: { id: objectId } } } as unknown as Stripe.Event;
}

function signedRequest(payload: string, signature?: string): Request {
  const header = signature ?? stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET });
  return new Request("http://localhost/api/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": header } });
}

const course: Grant = courseGrant({ _id: "course-practice-launch", slug: "practice-launch", title: "Practice Launch", mailchimpTag: null });

function session(overrides: Partial<Stripe.Checkout.Session> = {}): Stripe.Checkout.Session {
  return {
    id: "cs_test_123",
    mode: "payment",
    payment_status: "paid",
    amount_total: 49700,
    currency: "usd",
    customer: "cus_Test123",
    customer_details: { email: "Buyer@Example.com" },
    customer_email: null,
    client_reference_id: USER_ID,
    payment_intent: "pi_Test123",
    subscription: null,
    metadata: { source: "alc-site" },
    ...overrides,
  } as unknown as Stripe.Checkout.Session;
}

function fakeStripe(overrides: Partial<{ session: Stripe.Checkout.Session; priceIds: string[]; charge: Partial<Stripe.Charge>; dispute: Partial<Stripe.Dispute>; subscription: Partial<Stripe.Subscription>; sessionsForPi: Stripe.Checkout.Session[] }> = {}) {
  const api = {
    checkout: {
      sessions: {
        retrieve: vi.fn(async () => overrides.session ?? session()),
        listLineItems: vi.fn(async () => ({
          data: (overrides.priceIds ?? ["price_Course1"]).map((id) => ({ price: { id } }) as Stripe.LineItem),
          has_more: false,
        })),
        list: vi.fn(async () => ({ data: overrides.sessionsForPi ?? [session()] })),
      },
    },
    charges: { retrieve: vi.fn(async () => ({ id: "ch_Test1", amount: 49700, amount_refunded: 49700, currency: "usd", payment_intent: "pi_Test123", billing_details: { email: null }, ...overrides.charge }) as Stripe.Charge) },
    disputes: { retrieve: vi.fn(async () => ({ id: "dp_Test1", amount: 49700, currency: "usd", status: "needs_response", payment_intent: "pi_Test123", charge: "ch_Test1", ...overrides.dispute }) as Stripe.Dispute) },
    subscriptions: {
      retrieve: vi.fn(async () => ({ id: "sub_Test1", status: "active", cancel_at_period_end: false, items: { data: [{ current_period_end: 1_800_000_000 }] }, ...overrides.subscription }) as unknown as Stripe.Subscription),
    },
  } satisfies WebhookStripe;
  return api;
}

function dbScript(options: { begin?: boolean; fulfil?: unknown; refund?: unknown } = {}) {
  return fakeSupabase({
    rpc: (fn) => {
      switch (fn) {
        case "stripe_event_begin":
          return { data: options.begin ?? true, error: null };
        case "stripe_event_finish":
          return { data: null, error: null };
        case "fulfill_checkout":
          return { data: options.fulfil ?? { order_id: ORDER_ID, granted: true, pending: false }, error: null };
        case "record_refund":
          return { data: options.refund ?? { order_id: ORDER_ID, full_refund: true, revoked: 1 }, error: null };
        default:
          return { data: { order_id: ORDER_ID }, error: null };
      }
    },
  });
}

function deps(db: ReturnType<typeof fakeSupabase>, api: ReturnType<typeof fakeStripe>, grants = new Map([["price_Course1", [course]]])): WebhookDeps {
  return {
    stripe: api,
    db: db.client,
    graceDays: 7,
    resolvePriceGrants: vi.fn(async (ids: string[]) => ({ grants: new Map([...grants].filter(([id]) => ids.includes(id))), unmapped: ids.filter((id) => !grants.has(id)) })),
  };
}

const rpcCall = (db: ReturnType<typeof fakeSupabase>, fn: string) => db.rpc.mock.calls.find(([name]) => name === fn)?.[1];

describe("Stripe webhook HTTP layer", () => {
  const verify = (raw: string, sig: string) => stripe.webhooks.constructEvent(raw, sig, SECRET);
  const payload = JSON.stringify({ id: "evt_test_1", object: "event", type: "checkout.session.completed", livemode: false, data: { object: { id: "cs_test_123" } } });

  it("returns 400 and processes nothing when the signature is wrong", async () => {
    const process = vi.fn();
    const forged = stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_someone_else" });
    const response = await handleStripeWebhook(signedRequest(payload, forged), { configured: true, verify, process });
    expect(response.status).toBe(400);
    expect(process).not.toHaveBeenCalled();
  });

  it("returns 400 when the body was changed after signing", async () => {
    const process = vi.fn();
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET });
    const tampered = new Request("http://localhost/x", { method: "POST", body: payload.replace("cs_test_123", "cs_test_999"), headers: { "stripe-signature": header } });
    expect((await handleStripeWebhook(tampered, { configured: true, verify, process })).status).toBe(400);
    expect(process).not.toHaveBeenCalled();
  });

  it("returns 400 when the signature header is missing", async () => {
    const request = new Request("http://localhost/x", { method: "POST", body: payload });
    expect((await handleStripeWebhook(request, { configured: true, verify, process: vi.fn() })).status).toBe(400);
  });

  it("returns 503 when keys are missing (fails closed)", async () => {
    const process = vi.fn();
    expect((await handleStripeWebhook(signedRequest(payload), { configured: false, verify, process })).status).toBe(503);
    expect(process).not.toHaveBeenCalled();
  });

  it("verifies a good signature against the raw body, then returns 200", async () => {
    const process = vi.fn(async () => "processed" as const);
    const afterSuccess = vi.fn();
    const response = await handleStripeWebhook(signedRequest(payload), { configured: true, verify, process, afterSuccess });
    expect(response.status).toBe(200);
    expect(process).toHaveBeenCalledWith(expect.objectContaining({ id: "evt_test_1", type: "checkout.session.completed" }));
    expect(afterSuccess).toHaveBeenCalledOnce();
  });

  it("returns 500 (so Stripe retries) when processing fails", async () => {
    const process = vi.fn(async () => {
      throw new Error("db down");
    });
    expect((await handleStripeWebhook(signedRequest(payload), { configured: true, verify, process })).status).toBe(500);
  });
});

describe("processStripeEvent", () => {
  it("is a no-op for a duplicate event (stripe_event_begin = false)", async () => {
    const db = dbScript({ begin: false });
    const api = fakeStripe();
    const outcome = await processStripeEvent(event("checkout.session.completed", "cs_test_123"), deps(db, api));
    expect(outcome).toBe("duplicate");
    expect(db.rpc).toHaveBeenCalledTimes(1);
    expect(rpcCall(db, "fulfill_checkout")).toBeUndefined();
    expect(api.checkout.sessions.retrieve).not.toHaveBeenCalled();
  });

  it("checkout.session.completed re-fetches the session and calls fulfill_checkout with the right args", async () => {
    const db = dbScript();
    const api = fakeStripe();
    const outcome = await processStripeEvent(event("checkout.session.completed", "cs_test_123"), deps(db, api));
    expect(outcome).toBe("processed");
    expect(api.checkout.sessions.retrieve).toHaveBeenCalledWith("cs_test_123");
    expect(rpcCall(db, "stripe_event_begin")).toEqual({ p_event_id: "evt_test_1", p_type: "checkout.session.completed", p_object_id: "cs_test_123", p_livemode: false });
    expect(rpcCall(db, "fulfill_checkout")).toEqual({
      p_checkout_session_id: "cs_test_123",
      p_email: "Buyer@Example.com",
      p_mode: "payment",
      p_payment_status: "paid",
      p_amount_total: 49700,
      p_currency: "usd",
      p_course_keys: ["course-practice-launch"],
      p_payment_intent_id: "pi_Test123",
      p_subscription_id: null,
      p_stripe_customer_id: "cus_Test123",
      p_client_reference_id: USER_ID,
      p_plan_installments: null,
      p_access_until: null,
    });
    expect(rpcCall(db, "stripe_event_finish")).toEqual({ p_event_id: "evt_test_1", p_status: "processed" });
  });

  it("grants every key of a VIP challenge price", async () => {
    const db = dbScript();
    const api = fakeStripe({ priceIds: ["price_Vip1"] });
    await processStripeEvent(event("checkout.session.completed", "cs_test_123"), deps(db, api, new Map([["price_Vip1", challengeGrants("vip")]])));
    expect(rpcCall(db, "fulfill_checkout")?.p_course_keys).toEqual(["challenge-clinician-to-ceo", "challenge-clinician-to-ceo-vip"]);
  });

  it("records an unpaid (delayed) session without forcing a grant, and a failed async payment as failed", async () => {
    const db = dbScript();
    await processStripeEvent(event("checkout.session.completed", "cs_test_123"), deps(db, fakeStripe({ session: session({ payment_status: "unpaid" }) })));
    expect(rpcCall(db, "fulfill_checkout")?.p_payment_status).toBe("unpaid");

    const db2 = dbScript();
    await processStripeEvent(event("checkout.session.async_payment_failed", "cs_test_123"), deps(db2, fakeStripe()));
    expect(rpcCall(db2, "fulfill_checkout")?.p_payment_status).toBe("failed");
  });

  it("subscription checkout passes access_until = period end + grace days", async () => {
    const db = dbScript();
    const api = fakeStripe({ session: session({ mode: "subscription", subscription: "sub_Test1", payment_intent: null }) });
    await processStripeEvent(event("checkout.session.completed", "cs_test_123"), deps(db, api));
    expect(rpcCall(db, "fulfill_checkout")?.p_access_until).toBe(new Date((1_800_000_000 + 7 * 86_400) * 1000).toISOString());
    expect(rpcCall(db, "fulfill_checkout")?.p_subscription_id).toBe("sub_Test1");
  });

  it("fails (Stripe retries) when a site checkout has a price that maps to nothing", async () => {
    const db = dbScript();
    const api = fakeStripe({ priceIds: ["price_Unknown"] });
    await expect(processStripeEvent(event("checkout.session.completed", "cs_test_123"), deps(db, api))).rejects.toThrow("unmapped_price");
    expect(rpcCall(db, "fulfill_checkout")).toBeUndefined();
    expect(rpcCall(db, "stripe_event_finish")).toEqual({ p_event_id: "evt_test_1", p_status: "failed", p_error_code: "unmapped_price" });
  });

  it("ignores a checkout that is not from the site and sells nothing we map (e.g. a Payment Link)", async () => {
    const db = dbScript();
    const api = fakeStripe({ priceIds: ["price_Book"], session: session({ metadata: {} }) });
    expect(await processStripeEvent(event("checkout.session.completed", "cs_test_123"), deps(db, api))).toBe("ignored");
    expect(rpcCall(db, "fulfill_checkout")).toBeUndefined();
  });

  it("charge.refunded (full) calls record_refund with the cumulative amount and queues refund tags", async () => {
    const db = dbScript();
    const api = fakeStripe();
    expect(await processStripeEvent(event("charge.refunded", "ch_Test1"), deps(db, api))).toBe("processed");
    expect(api.checkout.sessions.list).toHaveBeenCalledWith({ payment_intent: "pi_Test123", limit: 1 });
    expect(rpcCall(db, "record_refund")).toEqual({
      p_checkout_session_id: "cs_test_123",
      p_payment_intent_id: "pi_Test123",
      p_email: "Buyer@Example.com",
      p_currency: "usd",
      p_amount: 49700,
      p_amount_refunded: 49700,
    });
    const outbox = db.calls.find((c) => c.table === "outbox");
    expect(outbox?.values).toEqual({ kind: "mailchimp_tag", ref: `refund:${ORDER_ID}` });
  });

  it("partial refund passes the partial amount and queues no refund tags", async () => {
    const db = dbScript({ refund: { order_id: ORDER_ID, full_refund: false, revoked: 0 } });
    const api = fakeStripe({ charge: { amount_refunded: 10000 } });
    await processStripeEvent(event("charge.refunded", "ch_Test1"), deps(db, api));
    expect(rpcCall(db, "record_refund")?.p_amount_refunded).toBe(10000);
    expect(db.calls.find((c) => c.table === "outbox")).toBeUndefined();
  });

  it("refund of a charge with no Checkout Session flags Anita instead of guessing", async () => {
    const db = dbScript();
    const api = fakeStripe({ sessionsForPi: [] });
    expect(await processStripeEvent(event("charge.refunded", "ch_Test1"), deps(db, api))).toBe("ignored");
    expect(rpcCall(db, "record_refund")).toBeUndefined();
    expect(db.calls.find((c) => c.table === "outbox")?.values).toEqual({ kind: "admin_flag", ref: "refund_without_session:ch_Test1" });
  });

  it("charge.dispute.created suspends access via record_dispute('open')", async () => {
    const db = dbScript();
    await processStripeEvent(event("charge.dispute.created", "dp_Test1"), deps(db, fakeStripe()));
    expect(rpcCall(db, "record_dispute")).toMatchObject({ p_checkout_session_id: "cs_test_123", p_dispute_status: "open", p_amount: 49700 });
  });

  it("maps dispute statuses (won/warning_closed restore-eligible, lost stays revoked)", () => {
    expect(disputeOutcome("won")).toBe("won");
    expect(disputeOutcome("warning_closed")).toBe("won");
    expect(disputeOutcome("lost")).toBe("lost");
    expect(disputeOutcome("needs_response")).toBe("open");
  });

  it("customer.subscription.deleted syncs the fresh subscription status", async () => {
    const db = dbScript();
    const api = fakeStripe({ subscription: { status: "canceled", cancel_at_period_end: false } });
    await processStripeEvent(event("customer.subscription.deleted", "sub_Test1"), deps(db, api));
    expect(rpcCall(db, "sync_subscription")).toEqual({
      p_subscription_id: "sub_Test1",
      p_status: "canceled",
      p_current_period_end: new Date(1_800_000_000 * 1000).toISOString(),
      p_cancel_at_period_end: false,
      p_installments_paid: null,
      p_grace_days: 7,
    });
  });

  it("invoice.payment_failed changes no access and flags Anita", async () => {
    const db = dbScript();
    await processStripeEvent(event("invoice.payment_failed", "in_Test1"), deps(db, fakeStripe()));
    expect(db.rpc.mock.calls.map(([fn]) => fn)).toEqual(["stripe_event_begin", "stripe_event_finish"]);
    expect(db.calls[0]?.values).toEqual({ kind: "admin_flag", ref: "invoice_payment_failed:in_Test1" });
  });

  it("marks unhandled event types as ignored", async () => {
    const db = dbScript();
    expect(await processStripeEvent(event("customer.created", "cus_Test123"), deps(db, fakeStripe()))).toBe("ignored");
    expect(rpcCall(db, "stripe_event_finish")).toEqual({ p_event_id: "evt_test_1", p_status: "ignored" });
  });
});
