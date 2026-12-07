import type { CourseOutline, OutlineLesson } from "./types";

/** Flattened, ordered lessons of a course with their module. */
export type FlatLesson = OutlineLesson & { slug: string; moduleId: string; moduleTitle: string | null; position: number };

export function flattenLessons(outline: Pick<CourseOutline, "modules">): FlatLesson[] {
  const lessons: FlatLesson[] = [];
  for (const courseModule of outline.modules ?? []) {
    for (const lesson of courseModule.lessons ?? []) {
      if (!lesson?._id || !lesson.slug) continue;
      lessons.push({
        ...lesson,
        slug: lesson.slug,
        moduleId: courseModule._id,
        moduleTitle: courseModule.title,
        position: lessons.length + 1,
      });
    }
  }
  return lessons;
}

/** The lesson with this slug, only if it belongs to the course's curriculum. */
export function findLessonInCourse(outline: Pick<CourseOutline, "modules">, lessonSlug: string): FlatLesson | null {
  return flattenLessons(outline).find((lesson) => lesson.slug === lessonSlug) ?? null;
}
