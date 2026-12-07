import "server-only";

/**
 * Signed lesson video playback. The video host is a pending decision
 * (docs/sanity.md; Mux signed playback recommended). Until it is chosen this
 * throws, and the lesson page renders its placeholder.
 *
 * Contract for the real implementation: call ONLY after has_course_access
 * passed for the member's session; read `lesson.video.videoId` from the
 * private dataset server-side; mint a short-lived token; never return the
 * signing key or a reusable public URL.
 */

export type SignedPlayback = {
  provider: "mux" | "bunny" | "vimeo";
  playbackId: string;
  token: string;
  expiresAt: string;
};

export class VideoNotConfiguredError extends Error {
  constructor(lessonId: string) {
    super(`Video playback is not configured yet (lesson ${lessonId}).`);
    this.name = "VideoNotConfiguredError";
  }
}

export async function getSignedPlayback(lessonId: string): Promise<SignedPlayback> {
  throw new VideoNotConfiguredError(lessonId);
}
