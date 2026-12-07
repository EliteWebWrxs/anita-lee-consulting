import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Needed } from "@/components/content/needed";
import { RichText } from "@/components/content/rich-text";
import { LessonVideo } from "@/components/members/lesson-video";
import { fetchCourses } from "@/lib/courses/fetch";
import { MEMBER_LESSON_CONTENT_QUERY } from "@/lib/courses/queries";
import type { MemberLessonContent } from "@/lib/courses/types";
import { resolveMemberLesson } from "@/lib/members/lesson";
import { formatPosition, LESSON_STATUS_LABELS, lessonStatus } from "@/lib/members/progress";
import { getSignedPlayback, VideoNotConfiguredError, type SignedPlayback } from "@/lib/members/video";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";
import { markLessonComplete, recordLessonOpened, saveLessonPosition } from "./actions";
import { RecordLessonOpen } from "./record-open";

export const metadata: Metadata = privateMetadata("Lesson");

/**
 * Lesson page. resolveMemberLesson checks session, curriculum membership and
 * has_course_access BEFORE the paid query (MEMBER_LESSON_CONTENT_QUERY) runs.
 */
export default async function LessonPage({ params }: PageProps<"/members/courses/[course]/[lesson]">) {
  const { course: courseSlug, lesson: lessonSlug } = await params;
  const { supabase, outline, lessons, lesson } = await resolveMemberLesson(courseSlug, lessonSlug);

  // Access confirmed. Only now read paid fields.
  const [content, { data: progressRow }] = await Promise.all([
    fetchCourses<MemberLessonContent>(MEMBER_LESSON_CONTENT_QUERY, { lessonId: lesson._id }),
    supabase
      .from("lesson_progress")
      .select("lesson_key, completed_at, last_position_seconds")
      .eq("course_key", outline._id)
      .eq("lesson_key", lesson._id)
      .maybeSingle(),
  ]);
  if (!content) notFound();

  const playback = content.hasVideo ? await loadPlayback(lesson._id) : null;
  const status = lessonStatus(progressRow ?? undefined);
  const index = lessons.findIndex((l) => l._id === lesson._id);
  const previous = index > 0 ? lessons[index - 1] : undefined;
  const next = lessons[index + 1];

  return (
    <article>
      <RecordLessonOpen action={recordLessonOpened.bind(null, courseSlug, lessonSlug)} />
      <nav aria-label="Lesson">
        <p>
          <Link href={memberRoutes.course(courseSlug)}>← {outline.title}</Link> · Lesson {lesson.position} of {lessons.length}
        </p>
      </nav>

      {content.hasVideo && (
        <section aria-label="Video">
          {playback ? (
            <LessonVideo
              playbackId={playback.playbackId}
              token={playback.token}
              thumbnailToken={playback.thumbnailToken}
              storyboardToken={playback.storyboardToken}
              title={content.title ?? "Lesson video"}
              lessonId={lesson._id}
            />
          ) : (
            <p>Video is temporarily unavailable. Your progress is saved.</p>
          )}
          {progressRow && progressRow.last_position_seconds > 0 && <p>Resume at {formatPosition(progressRow.last_position_seconds)}</p>}
        </section>
      )}

      <h1>{content.title}</h1>
      <p>Status: {LESSON_STATUS_LABELS[status]}</p>
      {content.body ? <RichText value={content.body} /> : <Needed>lesson text</Needed>}

      {content.downloads && content.downloads.length > 0 && (
        <section aria-labelledby="downloads">
          <h2 id="downloads">Downloads</h2>
          <ul>
            {content.downloads.map((download) => (
              <li key={download._key}>
                <a href={memberRoutes.download(lesson._id, download._key)} download>
                  {download.title}
                  {download.extension ? ` (${download.extension.toUpperCase()})` : ""}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {status !== "done" ? (
        <form action={markLessonComplete.bind(null, courseSlug, lessonSlug)}>
          <button type="submit">Mark complete</button>
        </form>
      ) : (
        <p>Completed.</p>
      )}

      {content.hasVideo && (
        <form action={saveLessonPosition.bind(null, courseSlug, lessonSlug)}>
          {/* Temporary manual control; the video player will save its position automatically. */}
          <label htmlFor="position">Video position (seconds)</label>
          <input id="position" name="position" type="number" min={0} max={86400} defaultValue={progressRow?.last_position_seconds ?? 0} />
          <button type="submit">Save position</button>
        </form>
      )}

      <nav aria-label="Previous and next lesson">
        <ul>
          {previous && (
            <li>
              <Link href={memberRoutes.lesson(courseSlug, previous.slug)}>Previous: {previous.title}</Link>
            </li>
          )}
          {next ? (
            <li>
              <Link href={memberRoutes.lesson(courseSlug, next.slug)}>Next: {next.title}</Link>
            </li>
          ) : (
            <li>
              <Link href={memberRoutes.course(courseSlug)}>Finish course</Link>
            </li>
          )}
        </ul>
      </nav>
    </article>
  );
}

async function loadPlayback(lessonId: string): Promise<SignedPlayback | null> {
  try {
    return await getSignedPlayback(lessonId);
  } catch (error) {
    // Not configured, no Mux video on the lesson, or a Mux/Sanity outage: the
    // lesson text and downloads still render.
    console.warn(JSON.stringify({ scope: "mux.playback", lesson: lessonId, error: error instanceof VideoNotConfiguredError ? "not_configured" : "sign_failed" }));
    return null;
  }
}
