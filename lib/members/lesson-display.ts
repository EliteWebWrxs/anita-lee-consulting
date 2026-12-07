import type { CourseOutline } from "@/lib/courses/types";
import type { FlatLesson } from "@/lib/courses/outline";

/** "Module {n} · Lesson {n}" numbers for a lesson in its course outline (1-based). */
export function lessonNumbers(outline: Pick<CourseOutline, "modules">, lesson: Pick<FlatLesson, "_id" | "moduleId">) {
  const modules = outline.modules ?? [];
  const moduleIndex = modules.findIndex((m) => m._id === lesson.moduleId);
  if (moduleIndex < 0) return { moduleNumber: null, lessonInModule: null };
  const lessons = (modules[moduleIndex]?.lessons ?? []).filter((l) => l?._id && l.slug);
  const lessonIndex = lessons.findIndex((l) => l._id === lesson._id);
  return { moduleNumber: moduleIndex + 1, lessonInModule: lessonIndex < 0 ? null : lessonIndex + 1 };
}

/** Whole minutes for display, at least 1; null when unknown. */
export function durationMinutes(seconds: number | null | undefined): number | null {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return null;
  return Math.max(1, Math.round(seconds / 60));
}

/** File size for download rows: "240 KB", "1.4 MB". */
export function formatBytes(bytes: number | null | undefined): string | null {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
}
