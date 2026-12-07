import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MailchimpApi } from "@/lib/mailchimp/client";
import { handleSignup } from "@/lib/mailchimp/signup";
import { handleInquiry } from "./inquiry";
import { checkSpam, clientIp, resetSpamLimiter } from "./spam";
import { verifyTurnstile } from "./turnstile";

const TEST_SECRET = "1x0000000000000000000000000000000AA"; // Cloudflare's documented always-pass test secret

function siteverify(success: boolean) {
  return vi.fn(async () => new Response(JSON.stringify({ success, "error-codes": success ? [] : ["invalid-input-response"] }), { status: 200 }));
}

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const inquiry = (extra: Record<string, string> = {}) =>
  form({
    name: "Ana Lee",
    email: "Ana@Example.com",
    message: "Keynote for 200 NPs",
    organization: "State NP Assoc",
    eventDate: "May 2027",
    location: "Virtual",
    role: "Press or partner",
    "cf-turnstile-response": "XXXX.DUMMY.TOKEN.XXXX",
    ...extra,
  });

beforeEach(() => {
  resetSpamLimiter();
  vi.stubEnv("TURNSTILE_SECRET_KEY", TEST_SECRET);
});
afterEach(() => vi.unstubAllEnvs());

describe("Turnstile", () => {
  it("posts the secret, token and ip to siteverify and accepts success", async () => {
    const fetchImpl = siteverify(true);
    expect(await verifyTurnstile("tok", "203.0.113.9", { fetchImpl: fetchImpl as unknown as typeof fetch })).toEqual({ ok: true });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    const body = init.body as URLSearchParams;
    expect(body.get("secret")).toBe(TEST_SECRET);
    expect(body.get("response")).toBe("tok");
    expect(body.get("remoteip")).toBe("203.0.113.9");
  });

  it("fails closed: rejected token, network error, missing token, missing secret", async () => {
    expect(await verifyTurnstile("tok", null, { fetchImpl: siteverify(false) as unknown as typeof fetch })).toEqual({ ok: false, reason: "rejected" });
    const down = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await verifyTurnstile("tok", null, { fetchImpl: down as unknown as typeof fetch })).toEqual({ ok: false, reason: "unavailable" });
    expect(await verifyTurnstile(null, null)).toEqual({ ok: false, reason: "missing_token" });
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    expect(await verifyTurnstile("tok", null)).toEqual({ ok: false, reason: "not_configured" });
  });
});

describe("spam checks", () => {
  it("honeypot and too-fast submissions are bots, before any network call", async () => {
    const fetchImpl = siteverify(true);
    expect(await checkSpam(form({ website: "http://spam" }), { formName: "t", ip: "1.1.1.1", fetchImpl: fetchImpl as unknown as typeof fetch })).toEqual({ ok: false, reason: "bot" });
    const now = 1_000_000;
    expect(await checkSpam(form({ startedAt: String(now - 500) }), { formName: "t", ip: "1.1.1.1", now, fetchImpl: fetchImpl as unknown as typeof fetch })).toEqual({ ok: false, reason: "bot" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("rate limits per form and ip", async () => {
    const fetchImpl = siteverify(true) as unknown as typeof fetch;
    for (let i = 0; i < 5; i++) expect((await checkSpam(form({ "cf-turnstile-response": "tok" }), { formName: "t", ip: "2.2.2.2", fetchImpl })).ok).toBe(true);
    expect(await checkSpam(form({ "cf-turnstile-response": "tok" }), { formName: "t", ip: "2.2.2.2", fetchImpl })).toEqual({ ok: false, reason: "rate_limited" });
    expect((await checkSpam(form({ "cf-turnstile-response": "tok" }), { formName: "t", ip: "3.3.3.3", fetchImpl })).ok).toBe(true);
  });

  it("reads the client ip from x-forwarded-for", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" }))).toBe("203.0.113.9");
    expect(clientIp(new Headers())).toBeNull();
  });
});

describe("speaking and contact forms", () => {
  const deps = (fetchImpl: typeof fetch, send = vi.fn(async () => ({ id: "em_1" }))) => ({
    ip: "203.0.113.9",
    send,
    inbox: "inbox@example.com",
    mailchimp: null,
    fetchImpl,
  });

  it("rejects a bad Turnstile token and sends nothing", async () => {
    const d = deps(siteverify(false) as unknown as typeof fetch);
    const state = await handleInquiry("speaking", inquiry(), d);
    expect(state.status).toBe("blocked");
    expect(d.send).not.toHaveBeenCalled();
  });

  it("silently drops honeypot submissions (looks sent, nothing sent)", async () => {
    const d = deps(siteverify(true) as unknown as typeof fetch);
    expect((await handleInquiry("contact", inquiry({ website: "x" }), d)).status).toBe("sent");
    expect(d.send).not.toHaveBeenCalled();
  });

  it("checks required fields and select options per form", async () => {
    const d = deps(siteverify(true) as unknown as typeof fetch);
    const speaking = await handleInquiry("speaking", form({ name: "A", email: "a@b.co", location: "On the moon" }), d);
    expect(speaking).toMatchObject({ status: "invalid", errors: { organization: expect.any(String), eventDate: expect.any(String), location: "Choose one option." } });
    expect(speaking.errors.message).toBeUndefined();
    const contact = await handleInquiry("contact", inquiry({ role: "" }), d);
    expect(contact.errors.role).toBe("Choose one option.");
    expect(d.send).not.toHaveBeenCalled();
  });

  it("validates before anything else", async () => {
    const d = deps(siteverify(true) as unknown as typeof fetch);
    const state = await handleInquiry("contact", form({ name: "", email: "nope", message: "" }), d);
    expect(state).toMatchObject({ status: "invalid", errors: { name: expect.any(String), email: expect.any(String), message: expect.any(String) } });
    expect(d.send).not.toHaveBeenCalled();
  });

  it("sends to the configured inbox with reply-to = sender", async () => {
    const d = deps(siteverify(true) as unknown as typeof fetch);
    expect((await handleInquiry("speaking", inquiry(), d)).status).toBe("sent");
    expect(d.send).toHaveBeenCalledWith(expect.objectContaining({ to: "inbox@example.com", replyTo: "ana@example.com", category: "speaking" }));
    const message = (d.send.mock.calls[0] as unknown as [{ text: string }])[0];
    expect(message.text).toContain("Organization: State NP Assoc");
  });

  it("not configured (no Turnstile secret, or no Resend) fails closed", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "replace-with-secret");
    const d = deps(siteverify(true) as unknown as typeof fetch);
    expect((await handleInquiry("contact", inquiry(), d)).status).toBe("not-configured");
    vi.stubEnv("TURNSTILE_SECRET_KEY", TEST_SECRET);
    expect((await handleInquiry("contact", inquiry(), { ...d, send: null })).status).toBe("not-configured");
    expect(d.send).not.toHaveBeenCalled();
  });

  it("a Resend failure is reported so the visitor can email directly", async () => {
    const failing = vi.fn(async () => {
      throw new Error("resend down");
    });
    expect((await handleInquiry("contact", inquiry(), deps(siteverify(true) as unknown as typeof fetch, failing))).status).toBe("error");
  });
});

describe("email signup", () => {
  const api = () =>
    ({
      getMember: vi.fn(async () => null),
      putMember: vi.fn<(email: string, body: Record<string, unknown>) => Promise<{ status: "pending" }>>(async () => ({ status: "pending" })),
      updateTags: vi.fn(async () => undefined),
    }) satisfies MailchimpApi;

  const signup = (extra: Record<string, string> = {}) =>
    form({ email: "Lead@Example.com", formLocation: "resource_landing", resource: "startup-checklist", "cf-turnstile-response": "XXXX.DUMMY.TOKEN.XXXX", ...extra });

  it("rejects a bad Turnstile token and never calls Mailchimp", async () => {
    const mailchimp = api();
    const result = await handleSignup(signup(), { ip: null, api: mailchimp, resourceTag: async () => "res", fetchImpl: siteverify(false) as unknown as typeof fetch });
    expect(result.status).toBe("blocked");
    expect(result.delivered).toBe(false);
    expect(mailchimp.getMember).not.toHaveBeenCalled();
  });

  it("honeypot: delivers the page as normal but never calls Mailchimp", async () => {
    const mailchimp = api();
    const result = await handleSignup(signup({ website: "bot" }), { ip: null, api: mailchimp, resourceTag: async () => "res", fetchImpl: siteverify(true) as unknown as typeof fetch });
    expect(result).toMatchObject({ status: "done", delivered: true });
    expect(mailchimp.getMember).not.toHaveBeenCalled();
  });

  it("uses the resource's Mailchimp tag from Sanity (server-side), not the browser", async () => {
    const mailchimp = api();
    const result = await handleSignup(signup({ tag: "vip-forged" }), {
      ip: "203.0.113.9",
      api: mailchimp,
      resourceTag: async (slug) => (slug === "startup-checklist" ? "resource-startup-checklist" : null),
      fetchImpl: siteverify(true) as unknown as typeof fetch,
    });
    expect(result).toMatchObject({ status: "done", resourceSlug: "startup-checklist" });
    const tags = (mailchimp.updateTags.mock.calls[0] as unknown as [string, { name: string }[]])[1].map((t) => t.name);
    expect(tags).toEqual(["form_resource_landing", "src_resource", "resource-startup-checklist"]);
    expect(mailchimp.putMember.mock.calls[0]?.[0]).toBe("lead@example.com");
  });

  it("ignores an unknown quiz stage, form location or resource", async () => {
    const fetchImpl = siteverify(true) as unknown as typeof fetch;
    expect((await handleSignup(form({ email: "a@example.com", formLocation: "admin" }), { ip: null, api: api(), resourceTag: async () => null, fetchImpl })).status).toBe("invalid");
    expect((await handleSignup(signup(), { ip: null, api: api(), resourceTag: async () => null, fetchImpl })).status).toBe("invalid");
  });

  it("Mailchimp failure still delivers the resource (status error, delivered)", async () => {
    const mailchimp = api();
    mailchimp.getMember.mockRejectedValueOnce(new Error("timeout"));
    const result = await handleSignup(signup(), { ip: null, api: mailchimp, resourceTag: async () => "res", fetchImpl: siteverify(true) as unknown as typeof fetch });
    expect(result).toMatchObject({ status: "error", delivered: true });
  });
  it("emails the resource request and subscribes the visitor", async () => {
    const mailchimp = api();
    const notifyResource = vi.fn(async () => undefined);
    const result = await handleSignup(signup(), { ip: null, api: mailchimp, resourceTag: async () => "resource-startup-checklist", notifyResource, fetchImpl: siteverify(true) as unknown as typeof fetch });
    expect(result).toMatchObject({ status: "done", notificationFailed: false });
    expect(notifyResource).toHaveBeenCalledWith(expect.objectContaining({ email: "lead@example.com", resourceSlug: "startup-checklist", result: null }));
    expect(mailchimp.putMember).toHaveBeenCalled();
  });

  it("shares only the validated quiz summary and uses its stage for Mailchimp", async () => {
    const mailchimp = api();
    const notifyResource = vi.fn(async () => undefined);
    const summary = { kind: "quiz", stage: "planning", focusArea: "financial", overallPercent: 50 };
    const data = signup({ formLocation: "quiz_result", resource: "", quizStage: "scaling", resourceResult: JSON.stringify({ ...summary, answers: "private" }) });
    const result = await handleSignup(data, { ip: null, api: mailchimp, resourceTag: async () => null, notifyResource, fetchImpl: siteverify(true) as unknown as typeof fetch });
    expect(result.status).toBe("done");
    expect(notifyResource).toHaveBeenCalledWith(expect.objectContaining({ result: summary }));
    expect(mailchimp.updateTags).toHaveBeenCalledWith("lead@example.com", expect.arrayContaining([{ name: "stage_planning", status: "active" }]));
    expect(JSON.stringify(mailchimp.putMember.mock.calls)).not.toContain("financial");
  });

  it("shares calculator totals without sending them to Mailchimp", async () => {
    const mailchimp = api();
    const notifyResource = vi.fn(async () => undefined);
    const summary = { kind: "calculator", revenueCents: 200000, costsCents: 125000 };
    const data = signup({ formLocation: "calculator_result", resource: "", resourceResult: JSON.stringify(summary) });
    const result = await handleSignup(data, { ip: null, api: mailchimp, resourceTag: async () => null, notifyResource, fetchImpl: siteverify(true) as unknown as typeof fetch });
    expect(result.status).toBe("done");
    expect(notifyResource).toHaveBeenCalledWith(expect.objectContaining({ result: summary }));
    expect(JSON.stringify(mailchimp.putMember.mock.calls)).not.toContain("200000");
  });

  it("still subscribes if Anita's notification fails", async () => {
    const mailchimp = api();
    const result = await handleSignup(signup(), { ip: null, api: mailchimp, resourceTag: async () => "res", notifyResource: async () => { throw new Error("unavailable"); }, fetchImpl: siteverify(true) as unknown as typeof fetch });
    expect(result).toMatchObject({ status: "done", notificationFailed: true });
    expect(mailchimp.putMember).toHaveBeenCalled();
  });

  it("still notifies Anita if Mailchimp fails", async () => {
    const mailchimp = api();
    mailchimp.getMember.mockRejectedValueOnce(new Error("timeout"));
    const notifyResource = vi.fn(async () => undefined);
    const result = await handleSignup(signup(), { ip: null, api: mailchimp, resourceTag: async () => "res", notifyResource, fetchImpl: siteverify(true) as unknown as typeof fetch });
    expect(result).toMatchObject({ status: "error", notificationFailed: false, delivered: true });
    expect(notifyResource).toHaveBeenCalledOnce();
  });

  it("doesn't notify or subscribe for invalid tool summaries or blocked submissions", async () => {
    const mailchimp = api();
    const notifyResource = vi.fn(async () => undefined);
    const deps = { ip: null, api: mailchimp, resourceTag: async () => "res", notifyResource, fetchImpl: siteverify(true) as unknown as typeof fetch };
    for (const resourceResult of ["", "null", '{"kind":"calculator","revenueCents":-1,"costsCents":0}', '{"kind":"quiz","stage":"invented"}']) {
      expect((await handleSignup(signup({ formLocation: "calculator_result", resourceResult }), deps)).status).toBe("invalid");
    }
    await handleSignup(signup({ website: "bot" }), deps);
    await handleSignup(signup(), { ...deps, fetchImpl: siteverify(false) as unknown as typeof fetch });
    expect(notifyResource).not.toHaveBeenCalled();
    expect(mailchimp.putMember).not.toHaveBeenCalled();
  });

});
