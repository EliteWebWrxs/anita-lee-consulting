import Image from "next/image";
import Link from "next/link";
import { CourseRows } from "@/components/members/course-rows";
import { StatusBlock } from "@/components/members/auth-status";
import { MemberTopBar } from "@/components/members/member-top-bar";
import { ProgressRing } from "@/components/rings/progress-ring";
import { ArrowLink, ButtonLink } from "@/components/ui/button";
import { pickResumeCourse } from "@/lib/members/course-summary";
import { requireMember } from "@/lib/members/guards";
import { loadMemberCourses } from "@/lib/members/load-courses";
import { DASHBOARD_COPY } from "@/lib/members/member-copy";
import { formatPosition } from "@/lib/members/progress";
import { memberRoutes, routes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Today");

const DASHBOARD_ROWS = 3;

/**
 * Dashboard "Today" (docs/design-spec.md 6.3): greeting, resume card (the
 * only primary), the first 3 courses. "Recent downloads" is not built: no
 * table records downloads yet.
 */
export default async function MembersDashboardPage({ searchParams }: PageProps<"/members">) {
  const { supabase, viewer } = await requireMember(memberRoutes.dashboard());
  const query = await searchParams;

  const [{ data: profile }, { courses, missing, inactive }] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", viewer.userId).maybeSingle(),
    loadMemberCourses(supabase),
  ]);
  const firstName = profile?.display_name?.trim().split(/\s+/)[0] ?? null;
  const resume = pickResumeCourse(courses);
  const allDone = courses.length > 0 && courses.every((c) => c.state === "complete");
  const empty = courses.length === 0 && missing.length === 0;
  const listed = courses.slice(0, DASHBOARD_ROWS);

  return (
    <>
      <MemberTopBar />
      <div className="px-6 pt-6 pb-10 lg:px-0 lg:pt-12">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-h4 font-semibold">{DASHBOARD_COPY.greeting(firstName)}</h1>
          <Image src="/images/anita-doorway.jpg" alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-full object-cover object-[50%_20%] [filter:var(--m-image-filter)]" />
        </div>

        {query.notice === "claimed" && (
          <div className="mt-6">
            <StatusBlock kind="status">{DASHBOARD_COPY.claimed}</StatusBlock>
          </div>
        )}

        {resume?.resume && (
          <section aria-labelledby="resume-heading" className="mt-6 border-t-2 border-(--m-primary) bg-(--m-surface) p-5">
            <h2 id="resume-heading" className="text-eyebrow font-semibold tracking-[0.06em] text-(--m-text-muted) uppercase">
              {DASHBOARD_COPY.resumeEyebrow}
            </h2>
            <div className="mt-4 flex items-center gap-4">
              <ProgressRing value={resume.percent} size={72} />
              <div className="min-w-0">
                <p className="text-small text-(--m-text-muted)">
                  {resume.resumeModule ? DASHBOARD_COPY.courseModule(resume.title, resume.resumeModule) : resume.title}
                </p>
                <p className="mt-1 line-clamp-2 text-[1.125rem] leading-snug font-semibold">{resume.resume.title}</p>
              </div>
            </div>
            <p className="mt-4 text-small">
              {DASHBOARD_COPY.lessonOf(resume.resume.position, resume.total)}
              {resume.resumeSeconds > 0 && (
                <>
                  {" · "}
                  <span className="text-(--m-accent)">{DASHBOARD_COPY.resumeAt(formatPosition(resume.resumeSeconds))}</span>
                </>
              )}
            </p>
            <ButtonLink
              href={memberRoutes.lesson(resume.slug, resume.resume.slug)}
              size="lg"
              className="mt-5 w-full"
              aria-label={DASHBOARD_COPY.continueLabel(resume.resume.title ?? resume.title)}
            >
              {DASHBOARD_COPY.continue}
            </ButtonLink>
          </section>
        )}

        {allDone && (
          <section className="mt-6 flex items-center gap-4 border-t-2 border-(--m-primary) bg-(--m-surface) p-5">
            <ProgressRing value={100} size={72} />
            <p>
              {DASHBOARD_COPY.allDone}{" "}
              <Link href={routes.coursesIndex()} className="font-semibold whitespace-nowrap text-(--m-primary) hover:underline">
                {DASHBOARD_COPY.seeMore} →
              </Link>
            </p>
          </section>
        )}

        {empty ? (
          <section aria-labelledby="empty-heading" className="mt-10">
            <h2 id="empty-heading" className="font-serif text-[1.375rem] font-semibold">
              {DASHBOARD_COPY.emptyHeading}
            </h2>
            <p className="mt-3">{DASHBOARD_COPY.emptyBody}</p>
            <div className="mt-6 flex flex-col gap-3">
              <ButtonLink href={routes.coursesIndex()} size="lg" className="w-full">
                {DASHBOARD_COPY.seeCourses}
              </ButtonLink>
              <ButtonLink href={memberRoutes.otherEmail()} variant="secondary" size="lg" className="w-full">
                {DASHBOARD_COPY.linkOther}
              </ButtonLink>
            </div>
            {inactive.length > 0 && (
              <div className="mt-10">
                <CourseRows courses={[]} inactive={inactive} />
              </div>
            )}
          </section>
        ) : (
          <section aria-labelledby="courses-heading" className="mt-10">
            <h2 id="courses-heading" className="font-serif text-[1.375rem] font-semibold">
              {DASHBOARD_COPY.coursesHeading}
            </h2>
            <div className="mt-3">
              <CourseRows courses={listed} inactive={courses.length <= DASHBOARD_ROWS ? inactive : []} missing={missing} />
            </div>
            {courses.length > DASHBOARD_ROWS && (
              <ArrowLink href={memberRoutes.courses()} className="mt-4">
                {DASHBOARD_COPY.allCourses}
              </ArrowLink>
            )}
          </section>
        )}
      </div>
    </>
  );
}
