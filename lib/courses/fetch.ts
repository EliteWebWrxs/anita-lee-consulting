import "server-only";
import { sanityEnv } from "@/sanity/env";
import { coursesClient } from "@/sanity/lib/courses-client";

/** True when the private courses dataset can be read (project id + read token). */
export const coursesConfigured =
  sanityEnv.isConfigured && Boolean(coursesClient.config().token) && !/^replace/i.test(coursesClient.config().token ?? "");

/**
 * Reads the PRIVATE courses dataset, uncached. Returns null when not
 * configured. Callers choose the query: PUBLIC_* for anyone, MEMBER_* only
 * after the access check (lib/courses/queries.ts).
 */
export async function fetchCourses<T>(query: string, params: Record<string, unknown> = {}): Promise<T | null> {
  if (!coursesConfigured) return null;
  const data = await coursesClient.fetch<T | null>(query, params, { cache: "no-store" });
  return data ?? null;
}
