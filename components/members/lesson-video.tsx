"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { buttonClass } from "@/components/ui/button";
import { formatPosition } from "@/lib/members/progress";
import { LESSON_COPY } from "@/lib/members/lesson-copy";
import { useLessonProgress, type ProgressTarget } from "./lesson-action-bar";

/** The Mux player chunk loads only after the tap (no Mux JS before it). */
const MuxPlayer = dynamic(() => import("@mux/mux-player-react"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-small text-[#E8E4DF]">…</div>,
});

export type LessonVideoSource =
  | { kind: "mux"; playbackId: string; token: string; thumbnailToken: string; storyboardToken: string; lessonId: string }
  | { kind: "unavailable" }
  | { kind: "preview" };

const SAVE_EVERY_S = 10;

/**
 * Lesson video (docs/design-spec.md 6.5): a dark 16:9 facade with the lesson
 * title, a thin brass ring and a 64 px play button. Tapping loads the Mux
 * player and plays from the saved position. The position saves every 10 s
 * and on pause through the same offline queue as completion.
 */
export function LessonVideo({
  title,
  source,
  resumeSeconds,
  target,
}: {
  title: string;
  source: LessonVideoSource;
  resumeSeconds: number;
  target: ProgressTarget;
}) {
  const { write } = useLessonProgress(target);
  const [started, setStarted] = useState<{ at: number } | null>(null);
  const [problem, setProblem] = useState<"offline" | "unavailable" | "preview" | null>(source.kind === "unavailable" ? "unavailable" : null);
  const lastSaved = useRef(resumeSeconds);

  const play = (at: number) => {
    if (!navigator.onLine) return setProblem("offline");
    if (source.kind === "preview") return setProblem("preview");
    if (source.kind !== "mux") return;
    setProblem(null);
    setStarted({ at });
  };

  const savePosition = (seconds: number) => {
    const whole = Math.floor(seconds);
    if (!Number.isFinite(whole) || whole < 0) return;
    lastSaved.current = whole;
    write(target.course, target.lesson, { position: whole }, { silent: true });
  };

  const message =
    problem === "offline"
      ? LESSON_COPY.videoOffline
      : problem === "unavailable"
        ? LESSON_COPY.videoUnavailable
        : problem === "preview"
          ? "Sample lesson (placeholder): the Mux player loads here on tap."
          : null;

  return (
    <section aria-label="Video" className="lg:mt-6">
      <div className="relative aspect-video overflow-hidden bg-(--m-video-bg) text-[#E8E4DF]">
        {started && source.kind === "mux" ? (
          <MuxPlayer
            className="absolute inset-0 size-full"
            playbackId={source.playbackId}
            tokens={{ playback: source.token, thumbnail: source.thumbnailToken, storyboard: source.storyboardToken }}
            streamType="on-demand"
            title={title}
            metadata={{ video_id: source.lessonId, video_title: title }}
            accentColor="#C9A15A"
            primaryColor="#FFFFFF"
            secondaryColor="transparent"
            startTime={started.at}
            autoPlay
            onTimeUpdate={(event) => {
              const t = (event.target as HTMLMediaElement).currentTime;
              if (Math.abs(t - lastSaved.current) >= SAVE_EVERY_S) savePosition(t);
            }}
            onPause={(event) => savePosition((event.target as HTMLMediaElement).currentTime)}
            onError={() => setProblem(navigator.onLine ? "unavailable" : "offline")}
          />
        ) : (
          <>
            <svg aria-hidden="true" focusable="false" viewBox="0 0 160 90" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
              <circle cx="128" cy="45" r="36" fill="none" stroke="#C9A15A" strokeWidth="1px" vectorEffect="non-scaling-stroke" />
            </svg>
            <p className="absolute top-4 left-4 max-w-[60%] font-serif text-[1.25rem] leading-snug font-semibold sm:top-6 sm:left-6">{title}</p>
            {message ? (
              <p role="status" className="absolute inset-x-4 bottom-4 max-w-[48ch] text-small sm:inset-x-6 sm:bottom-6">
                {message}
              </p>
            ) : null}
            {source.kind !== "unavailable" && problem !== "offline" && (
              <button
                type="button"
                onClick={() => play(resumeSeconds)}
                aria-label={LESSON_COPY.playLabel(title)}
                className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper text-ink focus-visible:outline-[#7FD9E4]"
              >
                <Icon name="play" size={28} className="translate-x-0.5" />
              </button>
            )}
          </>
        )}
      </div>
      {resumeSeconds > 0 && !started && source.kind !== "unavailable" && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-6 pt-4 lg:px-0">
          <button type="button" onClick={() => play(resumeSeconds)} className={buttonClass({ variant: "primary", className: "min-h-11" })}>
            {LESSON_COPY.resumeAt(formatPosition(resumeSeconds))}
          </button>
          <button type="button" onClick={() => play(0)} className={buttonClass({ variant: "text", className: "min-h-11" })}>
            {LESSON_COPY.startOver}
          </button>
        </div>
      )}
    </section>
  );
}
