"use server";

import { revalidatePath } from "next/cache";
import { resolveMemberLesson } from "@/lib/members/lesson";
import { memberRoutes } from "@/lib/routes";

/**
 * Lesson progress. Each action re-resolves the lesson and re-checks access
 * (course and lesson slugs arrive from the client), then writes with the
 * MEMBER'S session through save_lesson_progress (security invoker, RLS
 * requires has_course_access).
 */
async function save(
  courseSlug: string,
  lessonSlug: string,
  change: { position?: number | null; completed?: boolean },
): Promise<{ lessonJustCompleted: boolean; courseJustCompleted: boolean }> {
  const { supabase, outline, lessons, lesson } = await resolveMemberLesson(courseSlug, lessonSlug);
  const { data, error } = await supabase.rpc("save_lesson_progress", {
    p_course_key: outline._id,
    p_lesson_key: lesson._id,
    p_position_seconds: change.position ?? null,
    p_completed: change.completed ?? false,
    p_total_lessons: lessons.length,
  });
  if (error) throw new Error("Progress could not be saved.");
  const row = data?.[0];
  // analytics: `lesson_complete` (client, after this confirms) and `course_complete`
  // (server, Measurement Protocol) hook on these flags (docs/analytics-plan.md).
  return { lessonJustCompleted: row?.lesson_just_completed ?? false, courseJustCompleted: row?.course_just_completed ?? false };
}

/** Marks the lesson started and updates the resume pointer. analytics: `lesson_start`. */
export async function recordLessonOpened(courseSlug: string, lessonSlug: string): Promise<void> {
  await save(courseSlug, lessonSlug, {});
}

/**
 * Progress write from the lesson page's offline queue (completion and video
 * position). Arguments come from the browser, so they are checked here and the
 * lesson is re-resolved with an access check in save(). Completion revalidates
 * the lesson and course pages; position saves don't.
 */
export async function syncLessonProgress(
  courseSlug: unknown,
  lessonSlug: unknown,
  change: unknown,
): Promise<{ lessonJustCompleted: boolean; courseJustCompleted: boolean }> {
  if (typeof courseSlug !== "string" || typeof lessonSlug !== "string" || typeof change !== "object" || change === null) {
    throw new Error("Invalid progress update.");
  }
  const { completed, position } = change as { completed?: unknown; position?: unknown };
  const seconds = typeof position === "number" && Number.isInteger(position) && position >= 0 && position <= 86_400 ? position : null;
  const result = await save(courseSlug, lessonSlug, { completed: completed === true, position: seconds });
  if (completed === true) {
    revalidatePath(memberRoutes.lesson(courseSlug, lessonSlug));
    revalidatePath(memberRoutes.course(courseSlug));
  }
  return result;
}
