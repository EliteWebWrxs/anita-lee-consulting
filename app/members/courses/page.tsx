import { CourseRows } from "@/components/members/course-rows";
import { MemberTopBar } from "@/components/members/member-top-bar";
import { ButtonLink } from "@/components/ui/button";
import { requireMember } from "@/lib/members/guards";
import { loadMemberCourses } from "@/lib/members/load-courses";
import { DASHBOARD_COPY } from "@/lib/members/member-copy";
import { memberRoutes, routes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata(DASHBOARD_COPY.coursesHeading);

/** Every course on the account (design-spec 6.1): live courses, then ones no longer available. */
export default async function MemberCoursesPage() {
  const { supabase } = await requireMember(memberRoutes.courses());
  const { courses, missing, inactive } = await loadMemberCourses(supabase);
  const empty = courses.length === 0 && missing.length === 0;

  return (
    <>
      <MemberTopBar />
      <div className="px-6 pt-6 pb-10 lg:px-0 lg:pt-12">
        <h1 className="font-serif text-[1.75rem] leading-tight font-semibold">{DASHBOARD_COPY.coursesHeading}</h1>
        {empty && (
          <>
            <p className="mt-6 font-semibold">{DASHBOARD_COPY.emptyHeading}</p>
            <p className="mt-2">{DASHBOARD_COPY.emptyBody}</p>
            <div className="mt-6 flex flex-col gap-3">
              <ButtonLink href={routes.coursesIndex()} size="lg" className="w-full">
                {DASHBOARD_COPY.seeCourses}
              </ButtonLink>
              <ButtonLink href={memberRoutes.otherEmail()} variant="secondary" size="lg" className="w-full">
                {DASHBOARD_COPY.linkOther}
              </ButtonLink>
            </div>
          </>
        )}
        {(!empty || inactive.length > 0) && (
          <div className="mt-6">
            <CourseRows courses={courses} inactive={inactive} missing={missing} />
          </div>
        )}
      </div>
    </>
  );
}
