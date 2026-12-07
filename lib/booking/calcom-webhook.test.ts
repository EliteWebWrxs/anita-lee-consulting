import { describe, expect, it, vi } from "vitest";
import type { MailchimpApi } from "@/lib/mailchimp/client";
import { calSignature, handleCalWebhook, parseBookingCreated, verifyCalSignature } from "./calcom-webhook";

const SECRET = "cal_test_secret";

const booking = (responses: Record<string, unknown> = {}) =>
  JSON.stringify({
    triggerEvent: "BOOKING_CREATED",
    createdAt: "2026-12-06T12:00:00.000Z",
    payload: {
      uid: "bk_123",
      title: "Discovery Call",
      responses: {
        name: { label: "Your name", value: "Dana Smith" },
        email: { label: "Email", value: "Dana@Example.com" },
        notes: { label: "What do you want help with?", value: "free text that must never leave Cal.com" },
        ...responses,
      },
      attendees: [{ email: "dana@example.com", name: "Dana Smith", timeZone: "America/Chicago" }],
    },
  });

const request = (body: string, signature: string | null) =>
  new Request("http://localhost/api/webhooks/calcom", {
    method: "POST",
    body,
    headers: signature ? { "x-cal-signature-256": signature } : {},
  });

function api(existing: "subscribed" | null) {
  return {
    getMember: vi.fn(async () => (existing ? { status: existing } : null)),
    putMember: vi.fn<(email: string, body: Record<string, unknown>) => Promise<{ status: "pending" }>>(async () => ({ status: "pending" })),
    updateTags: vi.fn(async () => undefined),
  } satisfies MailchimpApi;
}

describe("Cal.com signature", () => {
  it("accepts the hex HMAC-SHA256 of the raw body and rejects anything else", () => {
    const body = booking();
    expect(verifyCalSignature(body, calSignature(body, SECRET), SECRET)).toBe(true);
    expect(verifyCalSignature(body, calSignature(body, "other"), SECRET)).toBe(false);
    expect(verifyCalSignature(body + " ", calSignature(body, SECRET), SECRET)).toBe(false);
    expect(verifyCalSignature(body, null, SECRET)).toBe(false);
    expect(verifyCalSignature(body, "short", SECRET)).toBe(false);
  });
});

describe("Cal.com webhook", () => {
  const deps = (mailchimp: MailchimpApi | null, secret: string | null = SECRET) => ({ secret, consentField: "marketing-consent", mailchimp });

  it("401 on a bad signature, nothing tagged", async () => {
    const mailchimp = api("subscribed");
    const body = booking();
    expect((await handleCalWebhook(request(body, calSignature(body, "wrong")), deps(mailchimp))).status).toBe(401);
    expect((await handleCalWebhook(request(body, null), deps(mailchimp))).status).toBe(401);
    expect(mailchimp.getMember).not.toHaveBeenCalled();
  });

  it("503 when the secret is not configured", async () => {
    const body = booking();
    expect((await handleCalWebhook(request(body, calSignature(body, SECRET)), deps(api(null), null))).status).toBe(503);
  });

  it("tags an existing contact booked_discovery_call; reads no intake answers", async () => {
    const mailchimp = api("subscribed");
    const body = booking();
    const response = await handleCalWebhook(request(body, calSignature(body, SECRET)), deps(mailchimp));
    expect(response.status).toBe(200);
    expect(mailchimp.updateTags).toHaveBeenCalledWith("dana@example.com", [{ name: "booked_discovery_call", status: "active" }]);
    expect(JSON.stringify(mailchimp.updateTags.mock.calls)).not.toContain("free text");
  });

  it("does not create a contact for a booker who didn't tick consent; does with consent (pending)", async () => {
    const noConsent = api(null);
    const body = booking();
    expect(await (await handleCalWebhook(request(body, calSignature(body, SECRET)), deps(noConsent))).json()).toMatchObject({ outcome: "skipped_no_consent" });
    expect(noConsent.putMember).not.toHaveBeenCalled();

    const withConsent = api(null);
    const consentBody = booking({ "marketing-consent": { label: "Send me Anita's emails", value: true } });
    await handleCalWebhook(request(consentBody, calSignature(consentBody, SECRET)), deps(withConsent));
    expect(withConsent.putMember.mock.calls[0]?.[1]).toMatchObject({ status_if_new: "pending", merge_fields: { FNAME: "Dana" } });
  });

  it("ignores other triggers (PING, cancellations) with 200", async () => {
    const body = JSON.stringify({ triggerEvent: "PING", payload: {} });
    const response = await handleCalWebhook(request(body, calSignature(body, SECRET)), deps(api(null)));
    expect(response.status).toBe(200);
    expect(parseBookingCreated(JSON.parse(body), "x")).toBeNull();
  });

  it("502 when Mailchimp fails, so Cal.com retries (tagging is idempotent)", async () => {
    const mailchimp = api("subscribed");
    mailchimp.updateTags.mockRejectedValueOnce(new Error("timeout"));
    const body = booking();
    expect((await handleCalWebhook(request(body, calSignature(body, SECRET)), deps(mailchimp))).status).toBe(502);
  });
});
