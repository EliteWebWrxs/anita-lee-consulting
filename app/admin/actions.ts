"use server";

import { redirect } from "next/navigation";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSE_KEYS_QUERY } from "@/lib/courses/queries";
import { isEmail, normalizeEmail, readText } from "@/lib/forms/validate";
import { requireAdmin } from "@/lib/members/guards";
import { isPublishedSanityId } from "@/lib/members/ids";
import { memberRoutes } from "@/lib/routes";

/**
 * Admin access changes. Each action re-checks is_admin(), then calls the
 * audited admin_* RPCs WITH THE ADMIN'S SESSION, so the database enforces the
 * role again. Never the service-role client.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function back(form: FormData, status: string): never {
  const returnTo = readText(form, "returnTo", 200);
  const base = returnTo.startsWith("/admin") && !returnTo.startsWith("//") ? returnTo.split("?")[0] : memberRoutes.admin();
  redirect(`${base}?status=${status}`);
}

export async function grantAccess(form: FormData) {
  const { supabase } = await requireAdmin(memberRoutes.admin());
  const courseKey = readText(form, "courseKey", 128);
  const userId = readText(form, "userId", 36);
  const email = normalizeEmail(readText(form, "email", 254));
  const source = readText(form, "source", 20) === "comp" ? "comp" : "admin_grant";
  const note = readText(form, "note", 500) || null;

  if (!isPublishedSanityId(courseKey)) back(form, "invalid-course");
  // The course must exist in Sanity (the database can't check this).
  const courses = await fetchCourses<{ _id: string }[]>(PUBLIC_COURSE_KEYS_QUERY);
  if (!courses?.some((course) => course._id === courseKey)) back(form, "invalid-course");
  if (!UUID.test(userId) && !isEmail(email)) back(form, "invalid-member");

  const { error } = await supabase.rpc("admin_grant_access", {
    p_course_key: courseKey,
    p_user_id: UUID.test(userId) ? userId : null,
    p_email: UUID.test(userId) ? null : email,
    p_source: source,
    p_note: note,
  });
  back(form, error ? "error" : "granted");
}

export async function revokeAccess(form: FormData) {
  const { supabase } = await requireAdmin(memberRoutes.admin());
  const entitlementId = readText(form, "entitlementId", 36);
  if (!UUID.test(entitlementId)) back(form, "error");
  const { error } = await supabase.rpc("admin_revoke_access", {
    p_entitlement_id: entitlementId,
    p_note: readText(form, "note", 500) || null,
  });
  back(form, error ? "error" : "revoked");
}

export async function restoreAccess(form: FormData) {
  const { supabase } = await requireAdmin(memberRoutes.admin());
  const entitlementId = readText(form, "entitlementId", 36);
  if (!UUID.test(entitlementId)) back(form, "error");
  const { error } = await supabase.rpc("admin_restore_access", {
    p_entitlement_id: entitlementId,
    p_note: readText(form, "note", 500) || null,
  });
  back(form, error ? "error" : "restored");
}
