import "server-only";
import { forbidden, notFound, redirect } from "next/navigation";
import { memberRoutes } from "@/lib/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AppSupabaseClient } from "@/lib/supabase/types";
import { checkCourseAccess, decideCourseAccess, getSessionState, type Viewer } from "./access";

/**
 * Server-side guards for member pages and server actions. proxy.ts only does
 * an optimistic redirect; these are the real checks. Call them at the top of
 * every member page and action, before any member or paid data is fetched.
 */

export type MemberContext = { supabase: AppSupabaseClient; viewer: Viewer };

/** Signed-in member or redirect to /sign-in?next=<returnPath>. */
export async function requireMember(returnPath: string): Promise<MemberContext> {
  const supabase = await createSupabaseServerClient();
  const session = await getSessionState(supabase);
  if (session.status !== "signed-in" || !supabase) redirect(memberRoutes.signIn(returnPath));
  return { supabase, viewer: session.viewer };
}

/**
 * Signed-in member WITH access to `courseKey`, checked by
 * `has_course_access` under the member's session. Signed out → sign-in.
 * No access (never bought, refunded, revoked, expired) → 403.
 */
export async function requireCourseAccess(courseKey: string, returnPath: string): Promise<MemberContext> {
  const supabase = await createSupabaseServerClient();
  const decision = decideCourseAccess(await checkCourseAccess(supabase, courseKey), memberRoutes.signIn(returnPath));
  if (decision.kind === "redirect") redirect(decision.to);
  if (decision.kind === "forbidden" || !supabase) forbidden();
  return { supabase, viewer: decision.viewer };
}

/** Admin (row in `admins`, via `is_admin()`), else 404 so /admin isn't revealed. */
export async function requireAdmin(returnPath: string): Promise<MemberContext> {
  const context = await requireMember(returnPath);
  const { data, error } = await context.supabase.rpc("is_admin");
  if (error || data !== true) notFound();
  return context;
}
