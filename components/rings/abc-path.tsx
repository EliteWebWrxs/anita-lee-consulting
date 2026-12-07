"use client";

import { useState } from "react";
import type { ArcKey } from "./geometry";

const KEYS: readonly string[] = ["align", "build", "create"];

/**
 * Arc highlight (2.5): hovering or focusing an item marked `data-arc` inside
 * this wrapper sets `data-active` so the matching arc turns teal. Pure
 * enhancement: the list links work without JS.
 */
export function AbcPath({ className, children }: { className?: string; children: React.ReactNode }) {
  const [active, setActive] = useState<ArcKey | null>(null);

  const pick = (target: EventTarget | null) => {
    const item = target instanceof Element ? target.closest<HTMLElement>("[data-arc]") : null;
    const key = item?.dataset.arc;
    setActive(key && KEYS.includes(key) ? (key as ArcKey) : null);
  };

  return (
    <div
      className={className}
      data-active={active ?? undefined}
      onPointerOver={(e) => pick(e.target)}
      onPointerLeave={() => setActive(null)}
      onFocus={(e) => pick(e.target)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActive(null);
      }}
    >
      {children}
    </div>
  );
}
