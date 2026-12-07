import Link from "next/link";
import { Needed } from "@/components/content/needed";
import { fetchCourses } from "@/lib/courses/fetch";
import { flattenLessons } from "@/lib/courses/outline";
import { PUBLIC_COURSES_BY_ID_QUERY } from "@/lib/courses/queries";
import type { CourseOutline } from "@/lib/courses/types";
import { requireMember } from "@/lib/members/guards";
import { resumeLesson } from "@/lib/members/progress";
import { memberRoutes, routes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Your courses");

/** Dashboard from `my_courses` (RLS: own live entitlements only), with a resume link per course. */
export default async function MembersDashboardPage({ searchParams }: PageProps<"/members">) {
  const { supabase } = await requireMember(memberRoutes.dashboard());
  const query = await searchParams;

  const [{ data: myCourses }, { data: courseProgress }, { data: lessonProgress }] = await Promise.all([
    supabase.from("my_courses").select("course_key, granted_at, expires_at"),
    supabase.from("course_progress").select("course_key, last_lesson_key, completed_at"),
    supabase.from("lesson_progress").select("course_key, lesson_key, completed_at, last_position_seconds"),
  ]);

  const keys = (myCourses ?? []).map((row) => row.course_key);
  const outlines = keys.length > 0 ? ((await fetchCourses<CourseOutline[]>(PUBLIC_COURSES_BY_ID_QUERY, { ids: keys })) ?? []) : [];

  return (
    <article>
      <h1>Your courses</h1>
      {query.notice === "claimed" && <p role="status">The course has been added to your account.</p>}

      {keys.length === 0 ? (
        <section aria-labelledby="empty">
          <h2 id="empty">No courses on this account yet</h2>
          <p>
            <Link href={routes.coursesIndex()}>See courses</Link>
          </p>
          <p>Bought with another email? Use the link in your purchase email to add it here.</p>
        </section>
      ) : (
        <ul>
          {keys.map((key) => {
            const outline = outlines.find((course) => course._id === key);
            if (!outline?.slug) {
              return (
                <li key={key}>
                  <Needed>course details for {key} (courses dataset not configured or course unpublished)</Needed>
                </li>
              );
            }
            const lessons = flattenLessons(outline);
            const progress = (lessonProgress ?? []).filter((row) => row.course_key === key);
            const pointer = (courseProgress ?? []).find((row) => row.course_key === key);
            const doneCount = progress.filter((row) => row.completed_at).length;
            const resume = resumeLesson(lessons, progress, pointer?.last_lesson_key);
            const complete = Boolean(pointer?.completed_at);

            return (
              <li key={key}>
                <h2>
                  <Link href={memberRoutes.course(outline.slug)}>{outline.title}</Link>
                </h2>
                <p>
                  {complete ? "Complete" : "In progress"}: {doneCount} of {lessons.length} lessons done
                </p>
                {resume && (
                  <p>
                    <Link href={memberRoutes.lesson(outline.slug, resume.slug)}>
                      Continue: lesson {resume.position} of {lessons.length}, {resume.title}
                    </Link>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
