import type { LessonAnalytics } from "@/lib/analytics/events";
import Link from "next/link";
import { LESSON_STATUS_LABELS, type LessonStatus } from "@/lib/members/progress";
import { LESSON_COPY } from "@/lib/members/lesson-copy";
import { DownloadRow, type LessonDownload } from "./download-row";
import { LessonActionBar, type ProgressTarget } from "./lesson-action-bar";
import { LessonVideo, type LessonVideoSource } from "./lesson-video";
import { OfflineBanner } from "./offline-banner";

export type LessonNavLink = { title: string; href: string };

export type LessonViewProps = {
  course: { title: string; href: string };
  position: number;
  total: number;
  moduleNumber: number | null;
  lessonInModule: number | null;
  title: string;
  durationMinutes: number | null;
  status: LessonStatus;
  /** Rendered lesson text (RichText, or a placeholder). */
  body: React.ReactNode;
  downloads: LessonDownload[];
  previous: LessonNavLink | null;
  next: LessonNavLink | null;
  video: LessonVideoSource | null;
  resumeSeconds: number;
  target: ProgressTarget;
  canUndo: boolean;
  /** Ids for lesson_complete / file_download (live lessons only). */
  analytics?: LessonAnalytics;
};

/**
 * The lesson page layout (docs/design-spec.md 6.5), shared by the real lesson
 * route and the development preview. Mobile order: top bar → video → title →
 * text → downloads → previous/next, with the fixed action bar at the bottom.
 * Purely presentational: the caller has already checked access.
 */
export function LessonView(props: LessonViewProps) {
  const { course, position, total, title, status } = props;
  const meta = [props.durationMinutes ? LESSON_COPY.minutes(props.durationMinutes) : null, LESSON_STATUS_LABELS[status]].filter(Boolean).join(" · ");

  return (
    <article className="lesson-page">
      <div className="flex h-14 items-center justify-between gap-4 px-6 lg:px-0">
        <Link href={course.href} className="line-clamp-1 flex min-h-11 min-w-0 items-center font-semibold text-(--m-primary) hover:underline">
          ← {course.title}
        </Link>
        <p className="shrink-0 text-small text-(--m-text-muted)" aria-label={LESSON_COPY.lessonOf(position, total)}>
          {position} / {total}
        </p>
      </div>
      <OfflineBanner />

      {props.video && <LessonVideo title={title} source={props.video} resumeSeconds={props.resumeSeconds} target={props.target} />}

      <div className="px-6 lg:px-0">
        <header className="pt-6">
          {props.moduleNumber !== null && props.lessonInModule !== null && (
            <p className="text-eyebrow font-semibold tracking-[0.06em] text-(--m-text-muted) uppercase">
              {LESSON_COPY.eyebrow(props.moduleNumber, props.lessonInModule)}
            </p>
          )}
          <h1 className="mt-2 font-serif text-[1.75rem] leading-tight font-semibold">{title}</h1>
          <p className="mt-2 text-small text-(--m-text-muted)">{meta}</p>
        </header>

        <div className="lesson-prose mt-8">{props.body}</div>

        {props.downloads.length > 0 && (
          <section aria-labelledby="downloads-heading" className="mt-12">
            <h2 id="downloads-heading" className="font-serif text-[1.375rem] font-semibold">
              {LESSON_COPY.downloadsHeading}
            </h2>
            <ul className="mt-3 border-t border-(--m-line)">
              {props.downloads.map((download) => (
                <DownloadRow key={download.key} download={download} lessonId={props.analytics?.lesson_id} />
              ))}
            </ul>
          </section>
        )}

        {(props.previous || props.next) && (
          <nav aria-label="Previous and next lesson" className="mt-12 grid border-t border-(--m-line) lg:grid-cols-2 lg:gap-6">
            {props.previous ? (
              <Link href={props.previous.href} className="flex min-h-14 flex-col justify-center border-b border-(--m-line) py-3 hover:underline">
                <span className="font-semibold text-(--m-primary)">{LESSON_COPY.previousLesson}</span>
                <span className="text-small text-(--m-text-muted)">{props.previous.title}</span>
              </Link>
            ) : (
              <span className="hidden lg:block" />
            )}
            {props.next && (
              <Link href={props.next.href} className="flex min-h-14 flex-col justify-center border-b border-(--m-line) py-3 hover:underline lg:items-end lg:text-right">
                <span className="font-semibold text-(--m-primary)">{LESSON_COPY.nextLessonLink}</span>
                <span className="text-small text-(--m-text-muted)">{props.next.title}</span>
              </Link>
            )}
          </nav>
        )}
      </div>

      {/* Bottom spacer: action bar height (76 px + safe area) + 24 px, so the last line scrolls clear. */}
      <div aria-hidden="true" className="h-[calc(124px+env(safe-area-inset-bottom))] lg:hidden" />
      <LessonActionBar
        target={props.target}
        analytics={props.analytics}
        initialDone={status === "done"}
        nextHref={props.next?.href ?? null}
        finishHref={course.href}
        canUndo={props.canUndo}
      />
    </article>
  );
}
