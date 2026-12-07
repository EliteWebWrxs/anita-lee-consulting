import Link from "next/link";
import { Needed } from "@/components/content/needed";
import { ProgressRing } from "@/components/rings/progress-ring";
import type { CourseSummary, InactiveCourse } from "@/lib/members/course-summary";
import { DASHBOARD_COPY } from "@/lib/members/member-copy";
import { memberRoutes } from "@/lib/routes";

const dateFormat: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" };

/**
 * "Your courses" rows (design-spec 6.3): 72 px, 40 px ring, title, progress
 * and status as words, chevron; the whole row is the link. Inactive courses
 * (refunded, paused, expired) show the content's wording with an empty ring.
 */
export function CourseRows({ courses, inactive = [], missing = [] }: { courses: CourseSummary[]; inactive?: InactiveCourse[]; missing?: string[] }) {
  return (
    <ul className="border-t border-(--m-line)">
      {courses.map((course) => (
        <li key={course.key} className="border-b border-(--m-line)">
          <Link href={memberRoutes.course(course.slug)} className="group flex min-h-18 items-center gap-4 py-3">
            <ProgressRing value={course.percent} size={40} />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold group-hover:underline">{course.title}</span>
              <span className="block text-small text-(--m-text-muted)">
                {DASHBOARD_COPY.courseRow(course.done, course.total)} · {DASHBOARD_COPY.status[course.state]}
              </span>
            </span>
            <span aria-hidden="true" className="text-(--m-text-muted)">
              ›
            </span>
          </Link>
        </li>
      ))}
      {inactive.map((course) => (
        <li key={course.key} className="flex min-h-18 items-center gap-4 border-b border-(--m-line) py-3">
          <ProgressRing value={0} size={40} />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-(--m-text-muted)">{course.title ?? course.key}</span>
            <span className="block text-small text-(--m-text-muted)">
              <WithContactLink text={inactiveText(course)} />
            </span>
          </span>
        </li>
      ))}
      {missing.map((key) => (
        <li key={key} className="border-b border-(--m-line) py-3">
          <Needed>course details for {key} (courses dataset not configured or course unpublished)</Needed>
        </li>
      ))}
    </ul>
  );
}

function inactiveText(course: InactiveCourse): string {
  if (course.reason === "paused") return `${DASHBOARD_COPY.paused} ${DASHBOARD_COPY.pausedHelp}`;
  if (course.reason === "expired") {
    const date = course.endedAt ? new Date(course.endedAt).toLocaleDateString("en-US", dateFormat) : "";
    return `${DASHBOARD_COPY.expired(date)} ${DASHBOARD_COPY.expiredHelp}`;
  }
  return `${DASHBOARD_COPY.revoked} ${DASHBOARD_COPY.revokedHelp}`;
}

/** Verbatim content text with its "Contact us" / "contact us" turned into the contact link. */
function WithContactLink({ text }: { text: string }) {
  const parts = text.split(/(Contact us|contact us)/);
  return (
    <>
      {parts.map((part, i) =>
        /^[Cc]ontact us$/.test(part) ? (
          <Link key={i} href="/contact" className="font-semibold text-(--m-primary) hover:underline">
            {part}
          </Link>
        ) : (
          part
        ),
      )}
    </>
  );
}
