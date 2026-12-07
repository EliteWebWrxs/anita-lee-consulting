import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabasePublicEnv } from "./env";
import type { AppSupabaseClient, Database } from "./types";

/**
 * Service-role (secret key) client. Bypasses RLS.
 *
 * Only for trusted server jobs: the Stripe webhook, the outbox worker and the
 * checkout success-status check (docs/backend.md section 6). Never use it to
 * decide member access: `has_course_access` returns false here because there
 * is no `auth.uid()`. Never import it from a client component.
 */
export function createSupabaseAdminClient(): AppSupabaseClient | null {
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!supabasePublicEnv || !secretKey || /^replace/i.test(secretKey)) return null;

  return createClient<Database>(supabasePublicEnv.url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
