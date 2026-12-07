import { describe, expect, it, vi } from "vitest";
import { challengeGrants, courseGrant } from "@/lib/stripe/catalog";
import { createMailchimpApi, mailchimpConfig, MailchimpError, subscriberHash, type MailchimpApi, type MemberStatus } from "./client";
import { tagContact, upsertSignup } from "./contacts";
import { buyerTags, refundTags, signupTags } from "./tags";

type Put = (email: string, body: Record<string, unknown>) => Promise<{ status: MemberStatus }>;

function fakeApi(status: MemberStatus | null, put?: Put) {
  return {
    getMember: vi.fn(async () => (status ? { status } : null)),
    putMember: vi.fn<Put>(put ?? (async () => ({ status: "pending" }))),
    updateTags: vi.fn(async () => undefined),
  } satisfies MailchimpApi;
}

describe("tag mapping", () => {
  it("maps form location, lead source, interest and resource", () => {
    expect(signupTags({ formLocation: "footer", leadSource: "newsletter", interest: "medspa" })).toEqual([
      { name: "form_footer", status: "active" },
      { name: "src_newsletter", status: "active" },
      { name: "interest_medspa", status: "active" },
    ]);
    expect(signupTags({ formLocation: "resource_landing", leadSource: "resource", resourceTag: " resource-startup-checklist " })).toContainEqual({
      name: "resource-startup-checklist",
      status: "active",
    });
  });

  it("a quiz stage replaces the other stages", () => {
    const tags = signupTags({ formLocation: "quiz_result", leadSource: "quiz", quizStage: "planning" });
    expect(tags).toContainEqual({ name: "stage_planning", status: "active" });
    expect(tags.filter((t) => t.status === "inactive").map((t) => t.name)).toEqual(["stage_exploring", "stage_launching", "stage_scaling"]);
  });

  it("buyers get `customer` plus one tag per offer; the Sanity tag wins for courses", () => {
    const grants = [
      ...challengeGrants("vip"),
      courseGrant({ _id: "c1", slug: "practice-launch", title: "Practice Launch", mailchimpTag: "buyer-practice-launch" }),
      courseGrant({ _id: "c2", slug: "medspa-101", title: "MedSpa 101" }),
    ];
    expect(buyerTags(grants).map((t) => t.name)).toEqual([
      "customer",
      "cust_challenge",
      "cust_challenge_vip",
      "buyer-practice-launch",
      "cust_course_medspa_101",
    ]);
  });

  it("full refund removes the buyer tag and adds refunded_*", () => {
    expect(refundTags([courseGrant({ _id: "c2", slug: "medspa-101", title: "MedSpa 101" })])).toEqual([
      { name: "cust_course_medspa_101", status: "inactive" },
      { name: "refunded_course_medspa_101", status: "active" },
    ]);
  });
});

describe("consent rules", () => {
  it("new signup is added as pending (double opt-in) with signup ip and time, then tagged", async () => {
    const api = fakeApi(null);
    const now = new Date("2026-12-06T12:00:00Z");
    expect(await upsertSignup(api, { email: "a@example.com", firstName: "Ana", tags: [{ name: "form_footer", status: "active" }], ip: "203.0.113.9", now })).toBe("added_pending");
    expect(api.putMember).toHaveBeenCalledWith("a@example.com", {
      email_address: "a@example.com",
      status_if_new: "pending",
      merge_fields: { FNAME: "Ana" },
      ip_signup: "203.0.113.9",
      timestamp_signup: "2026-12-06T12:00:00.000Z",
    });
    expect(api.updateTags).toHaveBeenCalledOnce();
  });

  it("existing subscriber: no status field is ever sent", async () => {
    const api = fakeApi("subscribed");
    await upsertSignup(api, { email: "a@example.com", tags: [] });
    expect(api.putMember).not.toHaveBeenCalled();
    await upsertSignup(api, { email: "a@example.com", firstName: "Ana", tags: [] });
    expect(api.putMember).toHaveBeenCalledWith("a@example.com", { merge_fields: { FNAME: "Ana" } });
  });

  it.each(["unsubscribed", "cleaned", "archived"] as const)("never re-subscribes or tags a %s contact", async (status) => {
    const api = fakeApi(status);
    expect(await upsertSignup(api, { email: "a@example.com", tags: [{ name: "x", status: "active" }] })).toBe("suppressed");
    expect(await tagContact(api, { email: "a@example.com", tags: [{ name: "x", status: "active" }], consented: true })).toBe("suppressed");
    expect(api.putMember).not.toHaveBeenCalled();
    expect(api.updateTags).not.toHaveBeenCalled();
  });

  it("treats Mailchimp's compliance-state refusal as handled", async () => {
    const api = fakeApi(null, async () => {
      throw new MailchimpError(400, "Member In Compliance State");
    });
    expect(await upsertSignup(api, { email: "a@example.com", tags: [] })).toBe("suppressed");
  });

  it("buyers/bookers without consent are not created, only existing contacts get tags", async () => {
    const missing = fakeApi(null);
    expect(await tagContact(missing, { email: "b@example.com", tags: [{ name: "customer", status: "active" }], consented: false })).toBe("skipped_no_consent");
    expect(missing.putMember).not.toHaveBeenCalled();

    const existing = fakeApi("subscribed");
    expect(await tagContact(existing, { email: "b@example.com", tags: [{ name: "customer", status: "active" }], consented: false })).toBe("tagged");
    expect(existing.putMember).not.toHaveBeenCalled();
    expect(existing.updateTags).toHaveBeenCalledWith("b@example.com", [{ name: "customer", status: "active" }]);
  });

  it("buyers who ticked Stripe's consent box are added as pending", async () => {
    const api = fakeApi(null);
    expect(await tagContact(api, { email: "b@example.com", tags: [], consented: true })).toBe("added_pending");
    expect(api.putMember.mock.calls[0]?.[1]).toMatchObject({ status_if_new: "pending" });
  });
});

describe("HTTP client", () => {
  const config = { apiKey: "key-us21", serverPrefix: "us21", audienceId: "aud123" };

  it("uses the MD5 subscriber hash of the lowercased email and Basic auth", async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ status: "subscribed" }), { status: 200 }));
    const api = createMailchimpApi(config, fetchImpl as unknown as typeof fetch);
    await api.getMember(" Test@Example.COM ");
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`https://us21.api.mailchimp.com/3.0/lists/aud123/members/${subscriberHash("test@example.com")}?fields=status`);
    expect(subscriberHash("test@example.com")).toBe("55502f40dc8b7c769880b10874abc9d0");
    expect((init.headers as Record<string, string>).authorization).toMatch(/^Basic /);
  });

  it("404 = not a member; 429 is retried; a 401 (bad key) surfaces as an error", async () => {
    const notFound = createMailchimpApi(config, (async () => new Response("{}", { status: 404 })) as unknown as typeof fetch);
    expect(await notFound.getMember("x@example.com")).toBeNull();

    const responses = [new Response("{}", { status: 429 }), new Response(JSON.stringify({ status: "pending" }), { status: 200 })];
    const flaky = vi.fn(async () => responses.shift()!);
    expect(await createMailchimpApi(config, flaky as unknown as typeof fetch).getMember("x@example.com")).toEqual({ status: "pending" });
    expect(flaky).toHaveBeenCalledTimes(2);

    const badKey = createMailchimpApi(config, (async () => new Response(JSON.stringify({ title: "API Key Invalid" }), { status: 401 })) as unknown as typeof fetch);
    await expect(badKey.getMember("x@example.com")).rejects.toMatchObject({ status: 401, title: "API Key Invalid" });
  });

  it("is not configured with placeholders", () => {
    expect(mailchimpConfig({ MAILCHIMP_API_KEY: "replace-with-api-key", MAILCHIMP_SERVER_PREFIX: "us1", MAILCHIMP_AUDIENCE_ID: "replace-with-audience-id" } as unknown as NodeJS.ProcessEnv)).toBeNull();
  });
});
