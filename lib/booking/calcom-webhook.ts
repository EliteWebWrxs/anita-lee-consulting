import { createHmac, timingSafeEqual } from "node:crypto";
import { errorCode, logIntegration } from "@/lib/integrations/log";
import type { MailchimpApi } from "@/lib/mailchimp/client";
import { tagContact } from "@/lib/mailchimp/contacts";
import { bookingTags } from "@/lib/mailchimp/tags";

/**
 * Cal.com webhook: BOOKING_CREATED -> tag the booker `booked_discovery_call`
 * in Mailchimp. Only name, email and the consent checkbox are read. Intake
 * answers are never copied anywhere (they can contain accidental PHI).
 *
 * Signature: `X-Cal-Signature-256` = hex HMAC-SHA256 of the RAW body with
 * CALCOM_WEBHOOK_SECRET, compared in constant time. (Cal.com's docs name
 * the header and algorithm but not the encoding; hex matches Cal.com's
 * source. Confirm with the dashboard's "Ping test".)
 *
 * The Mailchimp call runs inline (a few hundred ms) so a failure returns 502
 * and Cal.com retries; tagging is idempotent, so retries and duplicate
 * deliveries are harmless (no dedupe table needed).
 */
export function calSignature(rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
}

export function verifyCalSignature(rawBody: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const expected = Buffer.from(calSignature(rawBody, secret), "utf8");
  const given = Buffer.from(header.trim().toLowerCase(), "utf8");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export type BookingCreated = { uid: string; email: string; firstName: string | null; consented: boolean };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function responseValue(responses: unknown, key: string): unknown {
  if (!responses || typeof responses !== "object") return undefined;
  const entry = (responses as Record<string, unknown>)[key];
  return entry && typeof entry === "object" && "value" in entry ? (entry as { value: unknown }).value : entry;
}

function truthy(value: unknown): boolean {
  if (value === true) return true;
  if (typeof value === "string") return ["true", "yes", "on", "1"].includes(value.trim().toLowerCase());
  if (Array.isArray(value)) return value.length > 0;
  return false;
}

/** Extracts the minimum from a BOOKING_CREATED body, or null for anything else. */
export function parseBookingCreated(body: unknown, consentField: string): BookingCreated | null {
  if (!body || typeof body !== "object") return null;
  const { triggerEvent, payload } = body as { triggerEvent?: unknown; payload?: Record<string, unknown> };
  if (triggerEvent !== "BOOKING_CREATED" || !payload || typeof payload !== "object") return null;

  const uid = typeof payload.uid === "string" ? payload.uid.slice(0, 100) : "";
  const attendee = Array.isArray(payload.attendees) ? (payload.attendees[0] as Record<string, unknown> | undefined) : undefined;
  const rawEmail = responseValue(payload.responses, "email") ?? attendee?.email;
  const rawName = responseValue(payload.responses, "name") ?? attendee?.name;
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  if (!uid || !EMAIL_PATTERN.test(email) || email.length > 254) return null;

  const name = typeof rawName === "string" ? rawName : typeof rawName === "object" && rawName ? (rawName as { firstName?: unknown }).firstName : null;
  const firstName = typeof name === "string" ? (name.trim().split(/\s+/)[0]?.slice(0, 60) ?? null) : null;
  return { uid, email, firstName: firstName || null, consented: truthy(responseValue(payload.responses, consentField)) };
}

export type CalWebhookDeps = { secret: string | null; consentField: string; mailchimp: MailchimpApi | null };

export async function handleCalWebhook(request: Request, deps: CalWebhookDeps): Promise<Response> {
  if (!deps.secret) return Response.json({ error: "not configured" }, { status: 503 });
  const rawBody = await request.text();
  if (!verifyCalSignature(rawBody, request.headers.get("x-cal-signature-256"), deps.secret)) {
    logIntegration("calcom.webhook", { outcome: "rejected", reason: "bad_signature" }, "warn");
    return Response.json({ error: "bad signature" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "bad json" }, { status: 400 });
  }
  const booking = parseBookingCreated(body, deps.consentField);
  if (!booking) return Response.json({ received: true, outcome: "ignored" });
  if (!deps.mailchimp) {
    logIntegration("calcom.webhook", { booking: booking.uid, outcome: "mailchimp_not_configured" }, "warn");
    return Response.json({ received: true, outcome: "skipped" });
  }

  try {
    const outcome = await tagContact(deps.mailchimp, {
      email: booking.email,
      firstName: booking.firstName,
      tags: bookingTags(),
      consented: booking.consented,
    });
    logIntegration("calcom.webhook", { booking: booking.uid, outcome });
    return Response.json({ received: true, outcome });
  } catch (error) {
    logIntegration("calcom.webhook", { booking: booking.uid, outcome: "failed", error: errorCode(error) }, "error");
    return Response.json({ error: "tagging failed" }, { status: 502 });
  }
}
