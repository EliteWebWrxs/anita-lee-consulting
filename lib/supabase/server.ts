import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabasePublicEnv } from "./env";
import type { AppSupabaseClient, Database } from "./types";

/**
 * Supabase client bound to the request's auth cookies. Uses the publishable
 * key, so every query runs as the signed-in member under RLS.
 *
 * Returns null when Supabase isn't configured. Callers must treat that as
 * "no session" (deny member access).
 */
export async function createSupabaseServerClient(): Promise<AppSupabaseClient | null> {
  if (!supabasePublicEnv) return null;
  const cookieStore = await cookies();

  return createServerClient<Database>(supabasePublicEnv.url, supabasePublicEnv.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // proxy.ts refreshes the session before member pages render.
        }
      },
    },
  });
}
