"use client";

import MuxPlayer from "@mux/mux-player-react";

/**
 * Mux Player with signed tokens (unstyled: Mux's default controls only).
 * Receives only the playback id and short-lived tokens from the server.
 */
export function LessonVideo({
  playbackId,
  token,
  thumbnailToken,
  storyboardToken,
  title,
  lessonId,
}: {
  playbackId: string;
  token: string;
  thumbnailToken: string;
  storyboardToken: string;
  title: string;
  lessonId: string;
}) {
  return (
    <MuxPlayer
      playbackId={playbackId}
      tokens={{ playback: token, thumbnail: thumbnailToken, storyboard: storyboardToken }}
      streamType="on-demand"
      title={title}
      metadata={{ video_id: lessonId, video_title: title }}
    />
  );
}
