import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentText } from "@/components/content/needed";
import { MemberTopBar } from "@/components/members/member-top-bar";
import { ProgressRing } from "@/components/rings/progress-ring";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { isRenderable } from "@/lib/content/needed";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSE_OUTLINE_QUERY } from "@/lib/courses/queries";
import type { CourseOutline } from "@/lib/courses/types";
import { summarizeCourse } from "@/lib/members/course-summary";
import { requireCourseAccess, requireMember } from "@/lib/members/guards";
import { isSlug } from "@/lib/members/ids";
import { COURSE_COPY } from "@/lib/members/member-copy";
import { LESSON_STATUS_LABELS, lessonStatus, type LessonStatus } from "@/lib/members/progress";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = privateMetadata("Course");

/**
 * Course overview (docs/design-spec.md 6.4). Order: session → course id
 * (public outline fields) → has_course_access → member progress. No paid
 * lesson fields are read here, so lesson durations aren't shown.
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
    supabase.from("lesson_progress").select("course_key, lesson_key, completed_at, last_position_seconds").eq("course_key", outline._id),
    supabase.from("course_progress").select("course_key, last_lesson_key, completed_at, last_opened_at").eq("course_key", outline._id).maybeSingle(),
  ]);
  const progress = progressRows ?? [];
  const summary = summarizeCourse({ ...outline, slug: courseSlug }, progress, pointer ?? undefined);
  if (!summary) notFound();

  const title = outline.title ?? "";
  const complete = summary.state === "complete";
  const first = (outline.modules ?? []).flatMap((m) => m.lessons ?? []).find((l) => l?.slug);
  const target = complete ? first?.slug : summary.resume?.slug;
  const resumeLabel = complete ? COURSE_COPY.review : summary.state === "not-started" ? COURSE_COPY.start : COURSE_COPY.resume(summary.resume?.position ?? 1);
  const resumeHref = target ? memberRoutes.lesson(courseSlug, target) : null;
  const resumeVariant = complete ? "secondary" : "primary";
  const currentModule = summary.resume?.moduleId;
  const statusOf = (lessonId: string) => lessonStatus(progress.find((row) => row.lesson_key === lessonId));

  return (
    <>
      <MemberTopBar back={{ href: memberRoutes.courses(), label: COURSE_COPY.back }} />
      <div className="px-6 pb-28 lg:px-0 lg:pb-12">
        <header className="flex items-center gap-4 pt-4">
          <ProgressRing value={summary.percent} size={72} />
          <div className="min-w-0">
            <h1 className="font-serif text-[1.75rem] leading-tight font-semibold">{title}</h1>
            <p className="mt-1 text-small text-(--m-text-muted)">{COURSE_COPY.progress(summary.done, summary.total)}</p>
          </div>
        </header>
        {resumeHref && (
          <Link href={resumeHref} className={buttonClass({ variant: resumeVariant, size: "lg", className: "mt-6 hidden lg:inline-flex" })}>
            {resumeLabel}
          </Link>
        )}

        {complete && (
          <section className="mt-8 flex flex-col items-start gap-4 bg-(--m-surface) p-5 sm:flex-row sm:items-center">
            <ProgressRing value={100} size={120} />
            <div>
              <p className="font-semibold">{COURSE_COPY.completeHeading}</p>
              <p className="mt-1">{COURSE_COPY.completeBody(title)}</p>
              {isRenderable(COURSE_COPY.completeAccess) && (
                <div className="mt-2">
                  <ContentText text={COURSE_COPY.completeAccess} />
                </div>
              )}
            </div>
          </section>
        )}

        <div className="mt-8 border-t border-(--m-line)">
          {(outline.modules ?? []).map((courseModule, index) => {
            const lessons = (courseModule.lessons ?? []).filter((l) => l?._id && l.slug);
            if (lessons.length === 0) return null;
            const done = lessons.filter((l) => statusOf(l._id) === "done").length;
            return (
              <details key={courseModule._id} open={courseModule._id === currentModule || (!currentModule && index === 0)} className="group border-b border-(--m-line)">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
                  <span className="flex-1 text-[1.125rem] font-semibold">{COURSE_COPY.module(index + 1, courseModule.title ?? "")}</span>
                  <span className="text-small text-(--m-text-muted)">{COURSE_COPY.moduleCount(done, lessons.length)}</span>
                  <span aria-hidden="true" className="transition-transform duration-200 ease-standard group-open:rotate-45 motion-reduce:transition-none text-(--m-text-muted)">
                    <Icon name="plus" size={20} />
                  </span>
                </summary>
                <ol className="pb-2">
                  {lessons.map((lesson) => {
                    const status = statusOf(lesson._id);
                    return (
                      <li key={lesson._id} className="border-t border-(--m-line)">
                        <Link href={memberRoutes.lesson(courseSlug, lesson.slug ?? "")} className="group/row flex min-h-14 items-center gap-3 py-3">
                          <StatusIcon status={status} />
                          <span className="min-w-0 flex-1 group-hover/row:underline">{lesson.title}</span>
                          <span className={`text-small ${status === "done" ? "text-(--m-primary)" : "text-(--m-text-muted)"}`}>{LESSON_STATUS_LABELS[status]}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </details>
            );
          })}
        </div>
      </div>

      {resumeHref && (
        <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-(--z-sticky) flex h-16 items-center border-t border-(--m-line) bg-(--m-surface) px-6 lg:hidden">
          <Link href={resumeHref} className={buttonClass({ variant: resumeVariant, className: "w-full" })}>
            {resumeLabel}
          </Link>
        </div>
      )}
    </>
  );
}

/** 24 px status shape (6.4): check = done, half circle = in progress, empty circle = not started. Text sits beside it. */
function StatusIcon({ status }: { status: LessonStatus }) {
  if (status === "done") {
    return (
      <span className="text-(--m-primary)">
        <Icon name="check" size={24} />
      </span>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true" focusable="false" className="shrink-0 text-(--m-text-muted)">
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {status === "in-progress" && <path d="M12 3.5a8.5 8.5 0 010 17z" fill="currentColor" />}
    </svg>
  );
}
