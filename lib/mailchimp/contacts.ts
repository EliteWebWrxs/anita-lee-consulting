import type { MailchimpApi, MemberStatus } from "./client";
import { MailchimpError } from "./client";
import type { TagUpdate } from "./tags";

/**
 * Consent rules (docs/integrations.md section 4):
 *  - New people who opted in are added as `pending`: Mailchimp sends the
 *    double opt-in email. We never set `subscribed` directly.
 *  - unsubscribed / cleaned / archived people are NEVER changed or
 *    re-subscribed, and get no tags. The visitor still sees the same thanks.
 *  - An existing `transactional` contact who now opts in through a form
 *    becomes `pending` (they confirm by email).
 *  - People who did not opt in (buyers without Stripe consent, bookers who
 *    didn't tick the box) are never created. If they already exist, they
 *    only get tags. Decision: SKIP rather than add as `transactional`, so
 *    non-consenting buyers don't count toward the plan's contact limit.
 */
export type ContactOutcome = "added_pending" | "updated" | "tagged" | "suppressed" | "skipped_no_consent";

const SUPPRESSED: ReadonlySet<MemberStatus> = new Set(["unsubscribed", "cleaned", "archived"]);

export type SignupInput = {
  email: string;
  firstName?: string | null;
  tags: TagUpdate[];
  ip?: string | null;
  now?: Date;
};

/** Form signup (the visitor ticked/submitted an opt-in form). Idempotent. */
export async function upsertSignup(api: MailchimpApi, input: SignupInput): Promise<ContactOutcome> {
  const existing = await api.getMember(input.email);
  if (existing && SUPPRESSED.has(existing.status)) return "suppressed";

  const mergeFields = input.firstName ? { FNAME: input.firstName } : undefined;
  try {
    if (!existing) {
      await api.putMember(input.email, {
        email_address: input.email,
        status_if_new: "pending",
        ...(mergeFields ? { merge_fields: mergeFields } : {}),
        ...(input.ip ? { ip_signup: input.ip } : {}),
        timestamp_signup: (input.now ?? new Date()).toISOString(),
      });
    } else if (existing.status === "transactional") {
      await api.putMember(input.email, { status: "pending", ...(mergeFields ? { merge_fields: mergeFields } : {}) });
    } else if (mergeFields) {
      await api.putMember(input.email, { merge_fields: mergeFields });
    }
  } catch (error) {
    // "Member In Compliance State": Mailchimp refuses to re-add someone who left. Handled, not an error.
    if (error instanceof MailchimpError && error.status === 400 && /compliance/i.test(error.title)) return "suppressed";
    throw error;
  }
  await api.updateTags(input.email, input.tags);
  return existing ? "updated" : "added_pending";
}

/**
 * Tag someone because of something they did elsewhere (purchase, booking).
 * Creates a `pending` contact only with explicit consent; otherwise tags
 * existing contacts only.
 */
export async function tagContact(
  api: MailchimpApi,
  input: { email: string; tags: TagUpdate[]; consented: boolean; firstName?: string | null },
): Promise<ContactOutcome> {
  const existing = await api.getMember(input.email);
  if (existing && SUPPRESSED.has(existing.status)) return "suppressed";
  if (!existing || existing.status === "transactional") {
    if (input.consented) return upsertSignup(api, { email: input.email, firstName: input.firstName, tags: input.tags });
    if (!existing) return "skipped_no_consent";
  }
  await api.updateTags(input.email, input.tags);
  return "tagged";
}
