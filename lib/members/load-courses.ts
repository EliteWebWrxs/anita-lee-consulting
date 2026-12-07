import "server-only";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSES_BY_ID_QUERY } from "@/lib/courses/queries";
import type { CourseOutline } from "@/lib/courses/types";
import type { AppSupabaseClient } from "@/lib/supabase/types";
import { inactiveCourses, summarizeCourse, type CourseSummary, type InactiveCourse } from "./course-summary";

export type MemberCourses = {
  courses: CourseSummary[];
  /** Live course keys with no published outline (shown as a [NEEDED] marker in development only). */
  missing: string[];
  inactive: InactiveCourse[];
};

/**
 * The signed-in member's courses for the dashboard and /members/courses.
 * Reads only the member's own rows (RLS) and public outline fields.
 */
export async function loadMemberCourses(supabase: AppSupabaseClient): Promise<MemberCourses> {
  const [{ data: live }, { data: entitlements }, { data: pointers }, { data: progress }] = await Promise.all([
    supabase.from("my_courses").select("course_key, granted_at").order("granted_at", { ascending: true }),
    supabase.from("entitlements").select("course_key, revoked_at, revoke_reason, expires_at"),
    supabase.from("course_progress").select("course_key, last_lesson_key, completed_at, last_opened_at"),
    supabase.from("lesson_progress").select("course_key, lesson_key, completed_at, last_position_seconds"),
  ]);

  const liveKeys = [...new Set((live ?? []).map((row) => row.course_key))];
  const allKeys = [...new Set([...liveKeys, ...(entitlements ?? []).map((row) => row.course_key)])];
  const outlines = allKeys.length > 0 ? ((await fetchCourses<CourseOutline[]>(PUBLIC_COURSES_BY_ID_QUERY, { ids: allKeys })) ?? []) : [];
  const byId = new Map(outlines.map((o) => [o._id, o]));

  const courses: CourseSummary[] = [];
  const missing: string[] = [];
  for (const key of liveKeys) {
    const summary = summarizeCourse(
      byId.get(key),
      progress ?? [],
      (pointers ?? []).find((p) => p.course_key === key),
    );
    if (summary) courses.push(summary);
    else missing.push(key);
  }

  const titles = new Map(outlines.map((o) => [o._id, o.title]));
  return { courses, missing, inactive: inactiveCourses(entitlements ?? [], new Set(liveKeys), titles) };
}
