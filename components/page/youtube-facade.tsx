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
      className="group relative flex aspect-video w-full flex-col items-start justify-end overflow-hidden border border-fog/30 bg-teal-deep p-6 text-left text-paper md:p-10"
    >
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute -top-[30%] -right-[10%] w-[70%] text-brass/60">
        <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="1.5px" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brass text-ink transition-colors group-hover:bg-brass-hover">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28">
          <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
        </svg>
      </span>
      <span className="relative mt-5 max-w-[22ch] font-serif text-h3 font-semibold">{title}</span>
    </button>
  );
}
