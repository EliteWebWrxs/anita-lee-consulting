import "server-only";
import { fetchCourses } from "@/lib/courses/fetch";
import { MEMBER_LESSON_VIDEO_QUERY } from "@/lib/courses/queries";
import { isMuxPlaybackId, muxSigningConfig, signMuxToken } from "@/lib/mux/token";

/**
 * Signed lesson video playback (Mux, signed playback policy).
 *
 * Contract: call ONLY after has_course_access passed for the member's own
 * session (resolveMemberLesson does this for the lesson page). Reads the
 * playback id from the private dataset server-side and returns short-lived
 * tokens bound to that one playback id. Never returns the signing key or a
 * reusable public URL.
 */
export type SignedPlayback = {
  provider: "mux";
  playbackId: string;
  /** aud "v" (video + captions) */
  token: string;
  /** aud "t" (poster) */
  thumbnailToken: string;
  /** aud "s" (timeline hover previews) */
  storyboardToken: string;
  expiresAt: string;
};

export class VideoNotConfiguredError extends Error {
  constructor(lessonId: string, reason: string) {
    super(`Video playback is not available for lesson ${lessonId} (${reason}).`);
    this.name = "VideoNotConfiguredError";
  }
}

/** Lesson length + 2 hours, so a long lesson never expires mid-play. */
const EXTRA_SECONDS = 2 * 60 * 60;
const DEFAULT_DURATION_SECONDS = 60 * 60;

export async function getSignedPlayback(lessonId: string, now: Date = new Date()): Promise<SignedPlayback> {
  const config = muxSigningConfig();
  if (!config) throw new VideoNotConfiguredError(lessonId, "mux_not_configured");

  const video = await fetchCourses<{ provider: string | null; videoId: string | null; durationSeconds: number | null }>(
    MEMBER_LESSON_VIDEO_QUERY,
    { lessonId },
  );
  if (!video || video.provider !== "mux" || !isMuxPlaybackId(video.videoId)) {
    throw new VideoNotConfiguredError(lessonId, "no_mux_video");
  }

  const duration = video.durationSeconds && video.durationSeconds > 0 ? video.durationSeconds : DEFAULT_DURATION_SECONDS;
  const expiresAt = new Date(now.getTime() + (duration + EXTRA_SECONDS) * 1000);
  const [token, thumbnailToken, storyboardToken] = await Promise.all(
    (["v", "t", "s"] as const).map((audience) => signMuxToken(config, { playbackId: video.videoId!, audience, expiresAt })),
  );
  return {
    provider: "mux",
    playbackId: video.videoId,
    token: token!,
    thumbnailToken: thumbnailToken!,
    storyboardToken: storyboardToken!,
    expiresAt: expiresAt.toISOString(),
  };
}
