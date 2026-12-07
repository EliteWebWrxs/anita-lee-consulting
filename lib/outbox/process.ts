import { errorCode, logIntegration } from "@/lib/integrations/log";
import type { AppSupabaseClient } from "@/lib/supabase/types";
import {
  adminFlag,
  emailAccess,
  emailPaymentFailed,
  ga4Purchase,
  ga4Refund,
  mailchimpTag,
  type JobDeps,
  type JobOutcome,
} from "./jobs";

/**
 * Outbox worker. Runs from the Stripe webhook (after(), best effort) and
 * from /api/cron/outbox (every few minutes, the durable path).
 *
 * Claiming: each due row is leased with a compare-and-set on next_run_at,
 * so two workers never run the same job at once. Failure back-off:
 * 1 min, 5 min, 30 min, 2 h, 12 h, then `dead` (shown to Anita via admin).
 */
export const BACKOFF_MINUTES = [1, 5, 30, 120, 720] as const;
export const MAX_ATTEMPTS = BACKOFF_MINUTES.length + 1;
const LEASE_MINUTES = 5;
const DEFER_MINUTES = 60;

type OutboxKind = "email_access" | "email_payment_failed" | "mailchimp_tag" | "ga4_purchase" | "ga4_refund" | "admin_flag";

const HANDLERS: Record<OutboxKind, (ref: string, deps: JobDeps) => Promise<JobOutcome>> = {
  email_access: emailAccess,
  email_payment_failed: emailPaymentFailed,
  mailchimp_tag: mailchimpTag,
  ga4_purchase: ga4Purchase,
  ga4_refund: ga4Refund,
  admin_flag: adminFlag,
};

export type OutboxRunResult = { done: number; retried: number; dead: number; deferred: number; skipped: number };

const later = (now: Date, minutes: number) => new Date(now.getTime() + minutes * 60_000).toISOString();

export async function runOutbox(deps: JobDeps & { now?: () => Date }, options: { limit?: number } = {}): Promise<OutboxRunResult> {
  const db: AppSupabaseClient = deps.db;
  const now = deps.now ?? (() => new Date());
  const result: OutboxRunResult = { done: 0, retried: 0, dead: 0, deferred: 0, skipped: 0 };

  const { data: rows, error } = await db
    .from("outbox")
    .select("id, kind, ref, attempts, next_run_at")
    .eq("status", "pending")
    .lte("next_run_at", now().toISOString())
    .order("next_run_at", { ascending: true })
    .limit(options.limit ?? 20);
  if (error) throw new Error(`outbox_read:${error.code ?? "db"}`);

  for (const row of rows ?? []) {
    const { data: claimed, error: claimError } = await db
      .from("outbox")
      .update({ next_run_at: later(now(), LEASE_MINUTES) })
      .eq("id", row.id)
      .eq("status", "pending")
      .eq("next_run_at", row.next_run_at)
      .select("id");
    if (claimError || !claimed || claimed.length === 0) {
      result.skipped += 1;
      continue;
    }

    const handler = HANDLERS[row.kind as OutboxKind];
    try {
      const outcome = handler ? await handler(row.ref, deps) : ({ defer: "unknown_kind" } as const);
      if (outcome === "done") {
        await db.from("outbox").update({ status: "done", last_error: null }).eq("id", row.id);
        result.done += 1;
      } else {
        await db.from("outbox").update({ next_run_at: later(now(), DEFER_MINUTES), last_error: outcome.defer }).eq("id", row.id);
        result.deferred += 1;
      }
      logIntegration("outbox", { job: row.id, kind: row.kind, outcome: outcome === "done" ? "done" : outcome.defer });
    } catch (jobError) {
      const attempts = row.attempts + 1;
      const dead = attempts >= MAX_ATTEMPTS;
      const delay = BACKOFF_MINUTES[Math.min(attempts - 1, BACKOFF_MINUTES.length - 1)] ?? 720;
      await db
        .from("outbox")
        .update({
          attempts,
          status: dead ? "dead" : "pending",
          next_run_at: later(now(), delay),
          last_error: errorCode(jobError),
        })
        .eq("id", row.id);
      if (dead) result.dead += 1;
      else result.retried += 1;
      logIntegration("outbox", { job: row.id, kind: row.kind, outcome: dead ? "dead" : "retry", attempts, error: errorCode(jobError) }, "warn");
    }
  }
  return result;
}
