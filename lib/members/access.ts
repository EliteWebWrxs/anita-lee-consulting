import type { AppSupabaseClient } from "@/lib/supabase/types";
import { isPublishedSanityId } from "./ids";

/**
 * Access decisions for member content. Pure functions of a Supabase client
 * bound to the MEMBER'S OWN session (never the service-role client, for which
 * `has_course_access` is always false). Every failure path denies access.
 */

export type Viewer = { userId: string; email: string | null };

export type SessionState =
  | { status: "not-configured" }
  | { status: "signed-out" }
  | { status: "signed-in"; viewer: Viewer };

export type CourseAccess =
  | { status: "not-configured" }
  | { status: "signed-out" }
  | { status: "denied"; viewer: Viewer }
  | { status: "granted"; viewer: Viewer };

/** Reads the verified JWT claims (getClaims validates the token). */
export async function getSessionState(supabase: AppSupabaseClient | null): Promise<SessionState> {
  if (!supabase) return { status: "not-configured" };
  try {
    const { data, error } = await supabase.auth.getClaims();
    const claims = data?.claims;
    if (error || !claims || typeof claims.sub !== "string" || claims.sub === "") return { status: "signed-out" };
    // Anonymous sign-ins are off, but never treat one as a member.
    if (claims.is_anonymous === true) return { status: "signed-out" };
    return {
      status: "signed-in",
      viewer: { userId: claims.sub, email: typeof claims.email === "string" ? claims.email : null },
    };
  } catch {
    return { status: "signed-out" };
  }
}

/**
 * The one access check for paid content: `has_course_access(course_key)`
 * via RPC with the member's session. Runs before any paid field is fetched.
 * Refunds, disputes, expiry and admin revocation all surface as `false`.
 */
export async function checkCourseAccess(
  supabase: AppSupabaseClient | null,
  courseKey: string,
): Promise<CourseAccess> {
  const session = await getSessionState(supabase);
  if (session.status !== "signed-in") return session;
  if (!supabase || !isPublishedSanityId(courseKey)) return { status: "denied", viewer: session.viewer };

  try {
    const { data, error } = await supabase.rpc("has_course_access", { p_course_key: courseKey });
    if (error || data !== true) return { status: "denied", viewer: session.viewer };
    return { status: "granted", viewer: session.viewer };
  } catch {
    return { status: "denied", viewer: session.viewer };
  }
}

/** True if the member may read any of the given courses (a lesson can sit in more than one). */
export async function checkAnyCourseAccess(
  supabase: AppSupabaseClient | null,
  courseKeys: readonly string[],
): Promise<CourseAccess> {
  const session = await getSessionState(supabase);
  if (session.status !== "signed-in") return session;
  for (const key of courseKeys) {
    const result = await checkCourseAccess(supabase, key);
    if (result.status === "granted") return result;
  }
  return { status: "denied", viewer: session.viewer };
}

export type AccessDecision =
  | { kind: "allow"; viewer: Viewer }
  | { kind: "redirect"; to: string }
  | { kind: "forbidden" };

/**
 * Maps an access result to what a page does. Signed out (or Supabase not
 * configured) → sign-in with a return path. Signed in without access → 403.
 */
export function decideCourseAccess(access: CourseAccess, signInPath: string): AccessDecision {
  switch (access.status) {
    case "granted":
      return { kind: "allow", viewer: access.viewer };
    case "denied":
      return { kind: "forbidden" };
    case "signed-out":
    case "not-configured":
      return { kind: "redirect", to: signInPath };
  }
}
