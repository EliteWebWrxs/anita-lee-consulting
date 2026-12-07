"use server";

import { revalidatePath } from "next/cache";
import { readText } from "@/lib/forms/validate";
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

export async function markLessonComplete(courseSlug: string, lessonSlug: string): Promise<void> {
  await save(courseSlug, lessonSlug, { completed: true });
  revalidatePath(memberRoutes.lesson(courseSlug, lessonSlug));
}

/** Saves the video position in whole seconds (0 to 86400). Called by the player once a host is chosen. */
export async function saveLessonPosition(courseSlug: string, lessonSlug: string, form: FormData): Promise<void> {
  const seconds = Number.parseInt(readText(form, "position", 6), 10);
  if (!Number.isFinite(seconds) || seconds < 0 || seconds > 86_400) return;
  await save(courseSlug, lessonSlug, { position: seconds });
  revalidatePath(memberRoutes.lesson(courseSlug, lessonSlug));
}
