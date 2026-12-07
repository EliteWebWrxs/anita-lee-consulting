import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabasePublicEnv } from "./env";
import type { Database } from "./types";

/**
 * Refreshes the Supabase session cookies for this request (Supabase SSR
 * pattern for Next.js 16 proxy). Returns the response to send on, carrying
 * any refreshed cookies and Supabase's no-cache headers, plus the verified
 * user id (from `getClaims`, which validates the JWT).
 *
 * This is an optimistic check only. Pages, server actions and route handlers
 * verify the session and course access again on the server.
 */
export async function updateSession(
  request: NextRequest,
): Promise<{ response: NextResponse; userId: string | null }> {
  let response = NextResponse.next({ request });
  if (!supabasePublicEnv) return { response, userId: null };

  const supabase = createServerClient<Database>(supabasePublicEnv.url, supabasePublicEnv.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });

  try {
    // Must run straight after createServerClient: it refreshes an expiring token.
    const { data, error } = await supabase.auth.getClaims();
    const userId = !error && typeof data?.claims?.sub === "string" ? data.claims.sub : null;
    return { response, userId };
  } catch {
    return { response, userId: null };
  }
}
