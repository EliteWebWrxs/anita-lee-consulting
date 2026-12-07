import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Needed } from "@/components/content/needed";
import { RichText } from "@/components/content/rich-text";
import type { LessonVideoSource } from "@/components/members/lesson-video";
import { LessonView } from "@/components/members/lesson-view";
import { fetchCourses } from "@/lib/courses/fetch";
import { MEMBER_LESSON_CONTENT_QUERY } from "@/lib/courses/queries";
import type { MemberLessonContent } from "@/lib/courses/types";
import { durationMinutes, formatBytes, lessonNumbers } from "@/lib/members/lesson-display";
import { resolveMemberLesson } from "@/lib/members/lesson";
import { lessonStatus } from "@/lib/members/progress";
import { getSignedPlayback, VideoNotConfiguredError, type SignedPlayback } from "@/lib/members/video";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";
import { recordLessonOpened } from "./actions";
import { RecordLessonOpen } from "./record-open";

export const metadata: Metadata = privateMetadata("Lesson");

/**
 * Lesson page. resolveMemberLesson checks session, curriculum membership and
 * has_course_access BEFORE the paid query (MEMBER_LESSON_CONTENT_QUERY) runs.
 * Only rendered output reaches the client: the body as HTML, download names,
 * types and sizes, and (for video) the playback id with short-lived tokens.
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
  const index = lessons.findIndex((l) => l._id === lesson._id);
  const previous = index > 0 ? lessons[index - 1] : undefined;
  const next = lessons[index + 1];
  const { moduleNumber, lessonInModule } = lessonNumbers(outline, lesson);
  const title = content.title ?? lesson.title ?? "Lesson";
  const analytics = { course_id: outline._id, module_id: lesson.moduleId, lesson_id: lesson._id, lesson_position: lesson.position };

  const video: LessonVideoSource | null = !content.hasVideo
    ? null
    : playback
      ? {
          kind: "mux",
          lessonId: lesson._id,
          playbackId: playback.playbackId,
          token: playback.token,
          thumbnailToken: playback.thumbnailToken,
          storyboardToken: playback.storyboardToken,
        }
      : { kind: "unavailable" };

  return (
    <>
      <RecordLessonOpen action={recordLessonOpened.bind(null, courseSlug, lessonSlug)} firstOpen={!progressRow} analytics={analytics} />
      <LessonView
        course={{ title: outline.title ?? "Course", href: memberRoutes.course(courseSlug) }}
        position={lesson.position}
        total={lessons.length}
        moduleNumber={moduleNumber}
        lessonInModule={lessonInModule}
        title={title}
        durationMinutes={durationMinutes(content.durationSeconds)}
        status={lessonStatus(progressRow ?? undefined)}
        body={content.body?.length ? <RichText value={content.body} /> : <Needed>lesson text</Needed>}
        downloads={(content.downloads ?? []).map((download) => ({
          key: download._key,
          name: download.title ?? "Download",
          type: download.extension ? download.extension.toUpperCase() : null,
          size: formatBytes(download.size),
          href: memberRoutes.download(lesson._id, download._key),
        }))}
        previous={previous ? { title: previous.title ?? "", href: memberRoutes.lesson(courseSlug, previous.slug) } : null}
        next={next ? { title: next.title ?? "", href: memberRoutes.lesson(courseSlug, next.slug) } : null}
        video={video}
        resumeSeconds={progressRow?.completed_at ? 0 : (progressRow?.last_position_seconds ?? 0)}
        target={{ mode: "live", course: courseSlug, lesson: lessonSlug }}
        // Undo needs an "unmark" action; save_lesson_progress never undoes completion (design-spec 6.5: omit Undo).
        canUndo={false}
        analytics={analytics}
      />
    </>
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
