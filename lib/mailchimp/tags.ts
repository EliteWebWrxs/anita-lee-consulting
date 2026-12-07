import type { Grant } from "@/lib/stripe/catalog";

/**
 * The Mailchimp tag map (one place). Lowercase, underscore style to match
 * the quiz (`stage_<stage>`) and analytics plan (`src_*`, `cust_*`).
 * Reconcile with Anita's existing tags (intake Q6) before launch.
 *
 * Never sent to Mailchimp: booking intake answers, contact or speaking
 * message text, lesson progress, refund reasons, anything health-related.
 */
export const FORM_LOCATIONS = [
  "inline_blog",
  "inline_page",
  "footer",
  "popup_exit",
  "popup_timed",
  "resource_landing",
  "quiz_result",
  "calculator_result",
  "challenge_page",
  "about_page",
] as const;
export type FormLocation = (typeof FORM_LOCATIONS)[number];

export const INTERESTS = ["practice", "medspa", "wellness", "aesthetics", "leadership"] as const;
export type Interest = (typeof INTERESTS)[number];

export const LEAD_SOURCES = ["newsletter", "checklist", "calculator", "quiz", "challenge", "resource"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const QUIZ_STAGES = ["exploring", "planning", "launching", "scaling"] as const;
export type QuizStage = (typeof QUIZ_STAGES)[number];

export const CUSTOMER_TAG = "customer";
export const BOOKED_TAG = "booked_discovery_call";

export type TagUpdate = { name: string; status: "active" | "inactive" };

const MAX_TAG_LENGTH = 100;

export function isFormLocation(value: unknown): value is FormLocation {
  return typeof value === "string" && (FORM_LOCATIONS as readonly string[]).includes(value);
}
export function isInterest(value: unknown): value is Interest {
  return typeof value === "string" && (INTERESTS as readonly string[]).includes(value);
}
export function isLeadSource(value: unknown): value is LeadSource {
  return typeof value === "string" && (LEAD_SOURCES as readonly string[]).includes(value);
}
export function isQuizStage(value: unknown): value is QuizStage {
  return typeof value === "string" && (QUIZ_STAGES as readonly string[]).includes(value);
}

function clean(tag: string | null | undefined): string | null {
  const value = tag?.trim();
  return value && value.length <= MAX_TAG_LENGTH ? value : null;
}

/**
 * Signup tags. A quiz stage replaces the previous one: the other stage tags
 * are sent as inactive so a contact never carries two stages.
 */
export function signupTags(input: {
  formLocation: FormLocation;
  leadSource?: LeadSource | null;
  interest?: Interest | null;
  resourceTag?: string | null;
  quizStage?: QuizStage | null;
}): TagUpdate[] {
  const active = [
    `form_${input.formLocation}`,
    input.leadSource ? `src_${input.leadSource}` : null,
    input.interest ? `interest_${input.interest}` : null,
    clean(input.resourceTag),
    input.quizStage ? `stage_${input.quizStage}` : null,
  ].filter((t): t is string => t !== null);

  const tags: TagUpdate[] = [...new Set(active)].map((name) => ({ name, status: "active" }));
  if (input.quizStage) {
    for (const stage of QUIZ_STAGES) {
      if (stage !== input.quizStage) tags.push({ name: `stage_${stage}`, status: "inactive" });
    }
  }
  return tags;
}

/** Buyer tags from the grants of a paid order. */
export function buyerTags(grants: readonly Grant[]): TagUpdate[] {
  const names = new Set([CUSTOMER_TAG, ...grants.map((g) => clean(g.buyerTag)).filter((t): t is string => t !== null)]);
  return [...names].map((name) => ({ name, status: "active" }));
}

/** Full refund: mark refunded, remove the buyer tag for that offer (keeps `customer`). */
export function refundTags(grants: readonly Grant[]): TagUpdate[] {
  const tags: TagUpdate[] = [];
  for (const grant of grants) {
    const buyer = clean(grant.buyerTag);
    if (!buyer) continue;
    tags.push({ name: buyer, status: "inactive" });
    tags.push({ name: `refunded_${buyer.replace(/^cust_/, "")}`.slice(0, MAX_TAG_LENGTH), status: "active" });
  }
  return tags;
}

export function bookingTags(): TagUpdate[] {
  return [{ name: BOOKED_TAG, status: "active" }];
}

/** Inquiry forms: tagged only when the person ticked the marketing-consent box. */
export const INQUIRY_TAGS = {
  speaking: "src_speaking_inquiry",
  contact: "src_contact_form",
} as const;
