import type { FlatLesson } from "@/lib/courses/outline";

export type LessonProgressRow = { lesson_key: string; completed_at: string | null; last_position_seconds: number };

export type LessonStatus = "done" | "in-progress" | "not-started";

export const LESSON_STATUS_LABELS: Record<LessonStatus, string> = {
  done: "Done",
  "in-progress": "In progress",
  "not-started": "Not started",
};

export function lessonStatus(row: LessonProgressRow | undefined): LessonStatus {
  if (!row) return "not-started";
  return row.completed_at ? "done" : "in-progress";
}

/** Resume target: the last opened lesson if it is still in the course, else the first not-done lesson. */
export function resumeLesson(
  lessons: FlatLesson[],
  progress: LessonProgressRow[],
  lastLessonKey: string | null | undefined,
): FlatLesson | null {
  const last = lessons.find((lesson) => lesson._id === lastLessonKey);
  if (last) return last;
  const done = new Set(progress.filter((row) => row.completed_at).map((row) => row.lesson_key));
  return lessons.find((lesson) => !done.has(lesson._id)) ?? lessons[0] ?? null;
}

export function formatPosition(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
