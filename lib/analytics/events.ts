/**
 * Typed client analytics (docs/analytics-plan.md 9.3). The only place that
 * calls gtag. No-op on the server, without consent, and when GA isn't loaded
 * (no measurement id, or not production unless NEXT_PUBLIC_GA_DEBUG=on).
 * Parameters never carry PII: a guard drops values that look like an email
 * or run past 100 characters.
 */
import type { FormLocation } from "@/lib/mailchimp/tags";

type CallType = "discovery" | "consulting" | "speaking";
export type AnalyticsItem = { item_id: string; item_name: string; item_category: "challenge" | "course" | "consulting"; price?: number; quantity?: number };

export type LessonAnalytics = { course_id: string; module_id: string; lesson_id: string; lesson_position: number };

export type EventMap = {
  page_view: { page_location: string; page_title?: string };
  generate_lead: { form_location: FormLocation; lead_source: string; interest?: string };
  login: { method: "email" | "code" | "password" };
  view_item: { items: AnalyticsItem[]; value?: number; currency?: "USD" };
  begin_checkout: { items: AnalyticsItem[]; value?: number; currency?: "USD" };
  book_call: { call_type: CallType; booking_source: "cal_com" | "calendly" };
  book_call_open: { call_type: CallType; form_location: string };
  speaking_inquiry: { inquiry_type: string; org_type: string };
  contact_submit: { inquiry_type: string };
  quiz_start: { quiz_id: string };
  quiz_complete: { quiz_id: string; result_stage: string };
  calculator_complete: { calculator_id: string; result_band: string };
  resource_download: { resource_id: string; file_type: string };
  lesson_start: LessonAnalytics;
  lesson_complete: LessonAnalytics;
  file_download: { lesson_id: string; file_type: string };
  form_error: { area: "signup" | "checkout" | "booking" | "inquiry" | "contact"; error_code: string };
  consent_update: { analytics: "granted" | "denied" };
  popup_view: { popup_id: "startup_checklist"; form_location: FormLocation };
  popup_dismiss: { popup_id: "startup_checklist"; form_location: FormLocation };
};

export type EventName = keyof EventMap;
type Gtag = (command: "event", name: string, params: Record<string, unknown>) => void;

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID?.trim() || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || null;
export const GA_DEBUG = process.env.NEXT_PUBLIC_GA_DEBUG === "on";

/** Drops PII-looking values (emails, long free text). Arrays of items are checked field by field. */
export function sanitizeParams(params: Record<string, unknown>): Record<string, unknown> {
  const safe = (value: unknown): boolean =>
    typeof value === "string" ? !value.includes("@") && value.length <= 100 : typeof value !== "object" || value === null;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) out[key] = value.map((item: Record<string, unknown>) => Object.fromEntries(Object.entries(item).filter(([, v]) => safe(v))));
    else if (safe(value)) out[key] = value;
    else if (GA_DEBUG || process.env.NODE_ENV !== "production") console.warn(`[analytics] dropped "${key}" (looks like PII or free text)`);
  }
  return out;
}

export function track<E extends EventName>(name: E, params: EventMap[E]): void {
  if (typeof window === "undefined") return;
  if (document.documentElement.dataset.consent !== "granted") return;
  const gtag = (window as Window & { gtag?: Gtag }).gtag;
  if (!gtag) return;
  gtag("event", name, { ...sanitizeParams(params), ...(GA_DEBUG ? { debug_mode: true } : {}) });
}

/** GA item for a checkout offer ("challenge:vip", "course:slug"). The price is the displayed one, never the Stripe amount. */
export function offerItem(offer: string, name: string, priceDisplay?: string | null): AnalyticsItem {
  const [kind = "", id = ""] = offer.split(":");
  const price = Number(priceDisplay?.replace(/[$,\s]/g, ""));
  return {
    item_id: kind === "challenge" ? `challenge_${id}` : id,
    item_name: name,
    item_category: kind === "challenge" ? "challenge" : "course",
    ...(Number.isFinite(price) && price > 0 ? { price } : {}),
    quantity: 1,
  };
}
