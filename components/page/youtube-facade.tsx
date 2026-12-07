"use client";

import { useState } from "react";

/**
 * Click-to-load YouTube (docs/design-spec.md 5.3 §5): a deep-teal 16:9 poster
 * with the title and a brass play button. No YouTube request until the click;
 * then a youtube-nocookie iframe takes its place.
 */
export function YouTubeFacade({ videoId, title }: { videoId: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className="relative aspect-video w-full bg-teal-deep">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play video: ${title}`}
      className="group relative flex aspect-video w-full flex-col items-center justify-center gap-3 overflow-hidden sm:gap-5 border border-fog/30 bg-teal-deep p-6 text-center text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua md:p-10"
    >
      <span className="eyebrow hidden text-brass sm:block">Video</span>
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brass text-ink transition-[background-color,transform] duration-200 ease-standard group-hover:scale-105 group-hover:bg-brass-hover motion-reduce:group-hover:scale-100 sm:size-16 md:size-20">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 size-7 md:size-8">
          <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
        </svg>
      </span>
      <span className="max-w-[26ch] font-serif text-h4 font-semibold text-balance sm:text-h3">{title}</span>
    </button>
  );
}
