/**
 * Public Supabase settings. NEXT_PUBLIC_ values are read with literal
 * `process.env.NAME` access so Next.js can inline them for the browser.
 *
 * Missing or placeholder values give `null`, and every caller treats that as
 * "not configured": public pages still render, member routes deny access.
 * The secret key is read only in ./admin.ts (server-only).
 */

export type SupabasePublicEnv = { url: string; publishableKey: string };

const PLACEHOLDER_PATTERN = /your-project-ref|^replace|placeholder/i;

export function readSupabasePublicEnv(input: {
  url?: string;
  publishableKey?: string;
}): SupabasePublicEnv | null {
  const url = input.url?.trim() ?? "";
  const publishableKey = input.publishableKey?.trim() ?? "";
  if (!url || !publishableKey) return null;
  if (PLACEHOLDER_PATTERN.test(url) || PLACEHOLDER_PATTERN.test(publishableKey)) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  } catch {
    return null;
  }
  return { url, publishableKey };
}

export const supabasePublicEnv = readSupabasePublicEnv({
  url: process.env.NEXT_PUBLIC_SUPABASE_URL,
  publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});
