"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabasePublicEnv } from "./env";
import type { AppSupabaseClient, Database } from "./types";

/**
 * Browser client (publishable key, RLS applies). For client components that
 * need the member's session, e.g. the video player saving its position.
 * Returns null when Supabase isn't configured.
 */
export function createSupabaseBrowserClient(): AppSupabaseClient | null {
  if (!supabasePublicEnv) return null;
  return createBrowserClient<Database>(supabasePublicEnv.url, supabasePublicEnv.publishableKey);
}
