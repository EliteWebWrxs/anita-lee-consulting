import "server-only";
import { sanityEnv } from "@/sanity/env";
import { sanityFetch } from "@/sanity/lib/live";

/**
 * Reads the shared dataset through `sanityFetch` (live content, drafts in
 * draft mode). Returns null when Sanity isn't configured, so pages render
 * their [NEEDED] fallbacks instead of crashing.
 */
export async function fetchPublic<T>(query: string, params: Record<string, string> = {}): Promise<T | null> {
  if (!sanityEnv.isConfigured) return null;
  const { data } = await sanityFetch({ query, params });
  return (data ?? null) as T | null;
}
