import { flattenLessons, type FlatLesson } from "@/lib/courses/outline";
import type { CourseOutline } from "@/lib/courses/types";
import { lessonNumbers } from "./lesson-display";
import { resumeLesson, type LessonProgressRow } from "./progress";

export type CourseState = "complete" | "in-progress" | "not-started";

export type CourseSummary = {
  key: string;
  slug: string;
  title: string;
  total: number;
  done: number;
  /** 0 to 100 for ProgressRing. */
  percent: number;
  state: CourseState;
  resume: FlatLesson | null;
  resumeModule: number | null;
  /** Saved video position of the resume lesson, when it has one and isn't done. */
  resumeSeconds: number;
  lastOpenedAt: string | null;
};

export type InactiveCourse = { key: string; title: string | null; reason: "revoked" | "paused" | "expired"; endedAt: string | null };

type ProgressRow = LessonProgressRow & { course_key: string };
type PointerRow = { course_key: string; last_lesson_key: string; completed_at: string | null; last_opened_at: string };
type EntitlementRow = { course_key: string; revoked_at: string | null; revoke_reason: string | null; expires_at: string | null };

/** Progress for one live course. Missing outline (unpublished, dataset off) returns null; the caller shows a marker. */
export function summarizeCourse(outline: CourseOutline | undefined, progress: ProgressRow[], pointer: PointerRow | undefined): CourseSummary | null {
  if (!outline?.slug) return null;
  const lessons = flattenLessons(outline);
  const rows = progress.filter((row) => row.course_key === outline._id);
  const lessonIds = new Set(lessons.map((l) => l._id));
  const done = rows.filter((row) => row.completed_at && lessonIds.has(row.lesson_key)).length;
  const total = lessons.length;
  const complete = Boolean(pointer?.completed_at) || (total > 0 && done >= total);
  const resume = resumeLesson(lessons, rows, pointer?.last_lesson_key);
  const resumeRow = resume ? rows.find((row) => row.lesson_key === resume._id) : undefined;
  return {
    key: outline._id,
    slug: outline.slug,
    title: outline.title ?? "",
    total,
    done,
    percent: complete ? 100 : total > 0 ? Math.round((done / total) * 100) : 0,
    state: complete ? "complete" : rows.length > 0 || pointer ? "in-progress" : "not-started",
    resume,
    resumeModule: resume ? lessonNumbers(outline, resume).moduleNumber : null,
    resumeSeconds: resumeRow && !resumeRow.completed_at ? resumeRow.last_position_seconds : 0,
    lastOpenedAt: pointer?.last_opened_at ?? null,
  };
}

/** The resume card's course: the most recently opened unfinished course, else the first unfinished one. */
export function pickResumeCourse(courses: CourseSummary[]): CourseSummary | null {
  const open = courses.filter((c) => c.state !== "complete" && c.resume);
  return [...open].sort((a, b) => (b.lastOpenedAt ?? "").localeCompare(a.lastOpenedAt ?? ""))[0] ?? null;
}

/**
 * Courses the member had but can't open now, from their own entitlement rows
 * (RLS: owner only). A course with any live entitlement is never listed.
 * Disputes read as "paused"; refunds and other revocations as "revoked".
 */
export function inactiveCourses(rows: EntitlementRow[], liveKeys: Set<string>, titles: Map<string, string | null>, now = Date.now()): InactiveCourse[] {
  const byKey = new Map<string, InactiveCourse>();
  for (const row of rows) {
    if (liveKeys.has(row.course_key)) continue;
    const reason = row.revoked_at ? (row.revoke_reason === "disputed" ? "paused" : "revoked") : row.expires_at && Date.parse(row.expires_at) <= now ? "expired" : null;
    if (!reason) continue;
    const endedAt = row.revoked_at ?? row.expires_at;
    const existing = byKey.get(row.course_key);
    if (!existing || (endedAt ?? "") > (existing.endedAt ?? "")) {
      byKey.set(row.course_key, { key: row.course_key, title: titles.get(row.course_key) ?? null, reason, endedAt });
    }
  }
  return [...byKey.values()];
}
