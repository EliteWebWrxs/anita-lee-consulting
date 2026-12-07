"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * Click-to-load YouTube with a local 16:9 thumbnail and brass play button.
 * No YouTube request until the click;
 * then a youtube-nocookie iframe takes its place.
 */
export function YouTubeFacade({ videoId, title, thumbnailSrc }: { videoId: string; title: string; thumbnailSrc: string }) {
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
      className="group relative flex aspect-video w-full items-center justify-center overflow-hidden border border-fog/30 bg-teal-deep text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
    >
      <Image src={thumbnailSrc} alt="" fill sizes="(min-width: 1024px) 960px, 100vw" className="object-cover" />
      <span className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-brass text-ink shadow-lg transition-[background-color,transform] duration-200 ease-standard group-hover:scale-105 group-hover:bg-brass-hover motion-reduce:group-hover:scale-100 sm:size-16 md:size-20">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 size-7 md:size-8">
          <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
        </svg>
      </span>
    </button>
  );
}
