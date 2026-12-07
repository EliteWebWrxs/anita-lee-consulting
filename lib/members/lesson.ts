import "server-only";
import { notFound } from "next/navigation";
import { fetchCourses } from "@/lib/courses/fetch";
import { findLessonInCourse, flattenLessons, type FlatLesson } from "@/lib/courses/outline";
import { PUBLIC_COURSE_OUTLINE_QUERY } from "@/lib/courses/queries";
import type { CourseOutline } from "@/lib/courses/types";
import { memberRoutes } from "@/lib/routes";
import { requireCourseAccess, requireMember, type MemberContext } from "./guards";
import { isSlug } from "./ids";

export type LessonContext = MemberContext & {
  outline: CourseOutline;
  lessons: FlatLesson[];
  lesson: FlatLesson;
};

/**
 * Resolves a lesson URL for a member, in the required order:
 * 1. session (redirect to sign-in),
 * 2. course id and outline from PUBLIC fields only,
 * 3. the lesson must belong to that course's curriculum (the database can't know),
 * 4. has_course_access with the member's session (403 if not).
 * Only after this may a caller read paid lesson fields. Used by the lesson
 * page and by every progress action (bound arguments are not trusted).
 */
export async function resolveMemberLesson(courseSlug: string, lessonSlug: string): Promise<LessonContext> {
  const path = memberRoutes.lesson(courseSlug, lessonSlug);
  await requireMember(path);
  if (!isSlug(courseSlug) || !isSlug(lessonSlug)) notFound();

  const outline = await fetchCourses<CourseOutline>(PUBLIC_COURSE_OUTLINE_QUERY, { slug: courseSlug });
  if (!outline) notFound();
  const lesson = findLessonInCourse(outline, lessonSlug);
  if (!lesson) notFound();

  const context = await requireCourseAccess(outline._id, path);
  return { ...context, outline, lessons: flattenLessons(outline), lesson };
}
