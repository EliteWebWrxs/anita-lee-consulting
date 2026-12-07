import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchCourses } from "@/lib/courses/fetch";
import { flattenLessons } from "@/lib/courses/outline";
import { PUBLIC_COURSE_OUTLINE_QUERY } from "@/lib/courses/queries";
import type { CourseOutline } from "@/lib/courses/types";
import { requireCourseAccess, requireMember } from "@/lib/members/guards";
import { isSlug } from "@/lib/members/ids";
import { LESSON_STATUS_LABELS, lessonStatus, resumeLesson } from "@/lib/members/progress";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = privateMetadata("Course");

/**
 * Course overview. Order: session → course id (public outline fields) →
 * has_course_access → member progress. No paid lesson fields are read here.
 */
export default async function MemberCoursePage({ params }: PageProps<"/members/courses/[course]">) {
  const { course: courseSlug } = await params;
  const path = memberRoutes.course(courseSlug);
  await requireMember(path);
  if (!isSlug(courseSlug)) notFound();

  const outline = await fetchCourses<CourseOutline>(PUBLIC_COURSE_OUTLINE_QUERY, { slug: courseSlug });
  if (!outline) notFound();

  const { supabase } = await requireCourseAccess(outline._id, path);

  const [{ data: progressRows }, { data: pointer }] = await Promise.all([
    supabase
      .from("lesson_progress")
      .select("lesson_key, completed_at, last_position_seconds")
      .eq("course_key", outline._id),
    supabase.from("course_progress").select("last_lesson_key, completed_at").eq("course_key", outline._id).maybeSingle(),
  ]);
  const progress = progressRows ?? [];
  const lessons = flattenLessons(outline);
  const resume = resumeLesson(lessons, progress, pointer?.last_lesson_key);
  const doneCount = progress.filter((row) => row.completed_at).length;

  return (
    <article>
      <p>
        <Link href={memberRoutes.dashboard()}>← Your courses</Link>
      </p>
      <h1>{outline.title}</h1>
      <p>
        {doneCount} of {lessons.length} lessons done{pointer?.completed_at ? ". Course complete." : "."}
      </p>
      {resume && (
        <p>
          <Link href={memberRoutes.lesson(courseSlug, resume.slug)}>Resume: lesson {resume.position}, {resume.title}</Link>
        </p>
      )}

      <ol>
        {(outline.modules ?? []).map((courseModule) => (
          <li key={courseModule._id}>
            <section aria-labelledby={`module-${courseModule._id}`}>
              <h2 id={`module-${courseModule._id}`}>{courseModule.title}</h2>
              <ol>
                {lessons
                  .filter((lesson) => lesson.moduleId === courseModule._id)
                  .map((lesson) => {
                    const status = lessonStatus(progress.find((row) => row.lesson_key === lesson._id));
                    return (
                      <li key={lesson._id}>
                        <Link href={memberRoutes.lesson(courseSlug, lesson.slug)}>{lesson.title}</Link> ({LESSON_STATUS_LABELS[status]})
                      </li>
                    );
                  })}
              </ol>
            </section>
          </li>
        ))}
      </ol>
    </article>
  );
}
