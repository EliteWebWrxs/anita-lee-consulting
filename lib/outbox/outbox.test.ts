import { describe, expect, it, vi } from "vitest";
import { fakeSupabase, filterValue, type QueryCall } from "@/lib/integrations/fake-supabase";
import type { MailchimpApi } from "@/lib/mailchimp/client";
import type { Grant } from "@/lib/stripe/catalog";
import { emailAccess, ga4Purchase, mailchimpTag, type JobDeps } from "./jobs";
import { MAX_ATTEMPTS, runOutbox } from "./process";

const ORDER_ID = "8a6f2a46-0d3f-4b0c-a1f9-3c7e2b9d1e10";
const order = { id: ORDER_ID, email: "buyer@example.com", user_id: null, status: "paid", checkout_session_id: "cs_test_1", payment_intent_id: "pi_Test1", amount_total: 19700, currency: "usd" };
const grant: Grant = { key: "course-1", kind: "course", slug: "practice-launch", name: "Practice Launch", buyerTag: "cust_course_practice_launch" };

function tables(rows: { orders?: unknown; entitlements?: unknown[]; analytics?: unknown } = {}) {
  return (call: QueryCall) => {
    if (call.table === "orders") return { data: rows.orders === undefined ? order : rows.orders, error: null };
    if (call.table === "entitlements") return { data: rows.entitlements ?? [{ course_key: "course-1", user_id: null, revoked_at: null }], error: null };
    if (call.table === "analytics_sent") return { data: call.op === "select" ? (rows.analytics ?? null) : null, error: null };
    return { data: null, error: null };
  };
}

function baseDeps(db: ReturnType<typeof fakeSupabase>, overrides: Partial<JobDeps> = {}): JobDeps & { sent: ReturnType<typeof vi.fn> } {
  const sent = vi.fn(async () => ({ id: "em_1" }));
  return {
    db: db.client,
    stripe: {
      checkout: {
        sessions: {
          retrieve: vi.fn(async () => ({ id: "cs_test_1", metadata: { ga_client_id: "123.456", ga_session_id: "1700000000", offer: "course:practice-launch" }, consent: { promotions: "opt_in" } }) as never),
          listLineItems: vi.fn(async () => ({ data: [{ description: "Practice Launch" }] })),
        },
      },
    },
    email: { send: sent, config: { apiKey: "re_x", from: "a@b.co", replyTo: null, inbox: "inbox@b.co", adminInbox: "inbox@b.co" } },
    mailchimp: null,
    ga: null,
    describeGrantKeys: vi.fn(async () => [grant]),
    siteUrl: "http://localhost:3000",
    sent,
    ...overrides,
  };
}

describe("email_access job", () => {
  it("no account yet: invite link + single-use claim link, minted at send time", async () => {
    const db = fakeSupabase({
      query: tables(),
      generateLink: () => ({ data: { properties: { hashed_token: "hash123" } }, error: null }),
      rpc: (fn) => (fn === "issue_claim_token" ? { data: "TOKEN_abc", error: null } : { data: null, error: { message: fn } }),
    });
    const deps = baseDeps(db);
    expect(await emailAccess(ORDER_ID, deps)).toBe("done");
    expect(db.generateLink).toHaveBeenCalledWith({ type: "invite", email: "buyer@example.com" });
    expect(db.rpc).toHaveBeenCalledWith("issue_claim_token", { p_order_id: ORDER_ID, p_ttl: "14 days" });
    const message = (deps.sent.mock.calls[0] as unknown as [{ to: string; text: string; idempotencyKey: string }])[0];
    expect(message.to).toBe("buyer@example.com");
    expect(message.idempotencyKey).toBe(`email_access/${ORDER_ID}`);
    expect(message.text).toContain("http://localhost:3000/auth/confirm?token_hash=hash123&type=invite&next=%2Fmembers");
    expect(message.text).toContain("http://localhost:3000/claim/TOKEN_abc");
    expect(message.text).toContain("$197.00");
  });

  it("falls back to a magic link when the invite fails (account exists, unconfirmed)", async () => {
    const db = fakeSupabase({
      query: tables(),
      generateLink: ({ type }) => (type === "invite" ? { data: null, error: { message: "already registered" } } : { data: { properties: { hashed_token: "h2" } }, error: null }),
      rpc: () => ({ data: "TOKEN_abc", error: null }),
    });
    const deps = baseDeps(db);
    await emailAccess(ORDER_ID, deps);
    expect((deps.sent.mock.calls[0] as unknown as [{ text: string }])[0].text).toContain("type=magiclink");
  });

  it("buyer already matched to an account: 'ready' email, no tokens", async () => {
    const db = fakeSupabase({ query: tables({ entitlements: [{ course_key: "course-1", user_id: "u1", revoked_at: null }] }) });
    const deps = baseDeps(db);
    await emailAccess(ORDER_ID, deps);
    expect(db.generateLink).not.toHaveBeenCalled();
    expect(db.rpc).not.toHaveBeenCalled();
    expect((deps.sent.mock.calls[0] as unknown as [{ text: string }])[0].text).toContain("/sign-in?next=%2Fmembers");
  });

  it("refunded before the email went out: nothing is sent", async () => {
    const db = fakeSupabase({ query: tables({ orders: { ...order, status: "refunded" } }) });
    const deps = baseDeps(db);
    expect(await emailAccess(ORDER_ID, deps)).toBe("done");
    expect(deps.sent).not.toHaveBeenCalled();
  });

  it("defers (does not fail) when Resend isn't configured", async () => {
    expect(await emailAccess(ORDER_ID, baseDeps(fakeSupabase({ query: tables() }), { email: null }))).toEqual({ defer: "email_not_configured" });
  });
});

describe("mailchimp_tag job", () => {
  const api = () =>
    ({ getMember: vi.fn(async () => null), putMember: vi.fn<(email: string, body: Record<string, unknown>) => Promise<{ status: "pending" }>>(async () => ({ status: "pending" })), updateTags: vi.fn(async () => undefined) }) satisfies MailchimpApi;

  it("buyer who opted in at Stripe checkout is added as pending with buyer tags", async () => {
    const mailchimp = api();
    await mailchimpTag(ORDER_ID, baseDeps(fakeSupabase({ query: tables() }), { mailchimp }));
    expect(mailchimp.putMember.mock.calls[0]?.[1]).toMatchObject({ status_if_new: "pending" });
    expect(mailchimp.updateTags).toHaveBeenCalledWith("buyer@example.com", [
      { name: "customer", status: "active" },
      { name: "cust_course_practice_launch", status: "active" },
    ]);
  });

  it("refund job never creates contacts", async () => {
    const mailchimp = api();
    await mailchimpTag(`refund:${ORDER_ID}`, baseDeps(fakeSupabase({ query: tables() }), { mailchimp }));
    expect(mailchimp.putMember).not.toHaveBeenCalled();
    expect(mailchimp.updateTags).not.toHaveBeenCalled();
  });
});

describe("ga4_purchase job", () => {
  it("sends once with the checkout's GA ids, then records the dedupe key", async () => {
    const db = fakeSupabase({ query: tables() });
    const ga = vi.fn(async () => undefined);
    expect(await ga4Purchase(ORDER_ID, baseDeps(db, { ga }))).toBe("done");
    expect(ga).toHaveBeenCalledWith({
      clientId: "123.456",
      sessionId: "1700000000",
      events: [{ name: "purchase", params: expect.objectContaining({ transaction_id: "pi_Test1", value: 197, currency: "USD" }) }],
    });
    expect(db.calls.find((c) => c.table === "analytics_sent" && c.op === "upsert")?.values).toEqual({ event_key: "purchase:pi_Test1" });
  });

  it("already sent: no second event", async () => {
    const ga = vi.fn(async () => undefined);
    await ga4Purchase(ORDER_ID, baseDeps(fakeSupabase({ query: tables({ analytics: { event_key: "purchase:pi_Test1" } }) }), { ga }));
    expect(ga).not.toHaveBeenCalled();
  });
});

describe("runOutbox", () => {
  function outboxDb(job: { kind: string; ref: string; attempts: number }, claimed = true) {
    return fakeSupabase({
      query: (call) => {
        if (call.table !== "outbox") return tables()(call);
        if (call.op === "select") return { data: [{ id: 1, next_run_at: "2026-12-06T12:00:00+00:00", ...job }], error: null };
        if (call.op === "update" && filterValue(call, "next_run_at")) return { data: claimed ? [{ id: 1 }] : [], error: null };
        return { data: null, error: null };
      },
    });
  }
  const updates = (db: ReturnType<typeof fakeSupabase>) => db.calls.filter((c) => c.table === "outbox" && c.op === "update").map((c) => c.values);
  const now = () => new Date("2026-12-06T12:00:00Z");

  it("leases the row, runs the job and marks it done", async () => {
    const db = outboxDb({ kind: "admin_flag", ref: "partial_refund:x", attempts: 0 });
    const deps = baseDeps(db);
    expect(await runOutbox({ ...deps, now })).toMatchObject({ done: 1 });
    expect(updates(db)).toEqual([{ next_run_at: "2026-12-06T12:05:00.000Z" }, { status: "done", last_error: null }]);
    expect(deps.sent).toHaveBeenCalledWith(expect.objectContaining({ to: "inbox@b.co", idempotencyKey: "admin_flag/partial_refund:x" }));
  });

  it("skips a row another worker already leased", async () => {
    const db = outboxDb({ kind: "admin_flag", ref: "x", attempts: 0 }, false);
    const deps = baseDeps(db);
    expect(await runOutbox({ ...deps, now })).toMatchObject({ skipped: 1, done: 0 });
    expect(deps.sent).not.toHaveBeenCalled();
  });

  it("backs off on failure and marks dead after the last attempt", async () => {
    const failing = vi.fn(async () => {
      throw new Error("resend 500");
    });
    const db = outboxDb({ kind: "admin_flag", ref: "x", attempts: 0 });
    await runOutbox({ ...baseDeps(db, { email: { send: failing, config: { apiKey: "k", from: "f", replyTo: null, inbox: "i@b.co", adminInbox: "i@b.co" } } }), now });
    expect(updates(db)[1]).toMatchObject({ attempts: 1, status: "pending", next_run_at: "2026-12-06T12:01:00.000Z" });

    const last = outboxDb({ kind: "admin_flag", ref: "x", attempts: MAX_ATTEMPTS - 1 });
    expect(await runOutbox({ ...baseDeps(last, { email: { send: failing, config: { apiKey: "k", from: "f", replyTo: null, inbox: "i@b.co", adminInbox: "i@b.co" } } }), now })).toMatchObject({ dead: 1 });
    expect(updates(last)[1]).toMatchObject({ status: "dead", attempts: MAX_ATTEMPTS });
  });

  it("defers jobs whose provider isn't configured without using an attempt", async () => {
    const db = outboxDb({ kind: "ga4_purchase", ref: ORDER_ID, attempts: 0 });
    expect(await runOutbox({ ...baseDeps(db), now })).toMatchObject({ deferred: 1 });
    expect(updates(db)[1]).toEqual({ next_run_at: "2026-12-06T13:00:00.000Z", last_error: "ga4_not_configured" });
  });
});
