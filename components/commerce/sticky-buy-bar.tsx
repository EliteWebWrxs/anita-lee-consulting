"use client";

import { useEffect, useState } from "react";

/**
 * Sticky mobile buy bar (docs/design-spec.md 4.13): appears once the hero buy
 * button (#buy-hero) has scrolled out of view, hides while the final CTA
 * (#buy-final) is visible. Mobile only.
 */
export function StickyBuyBar({ name, children }: { name: string; children: React.ReactNode }) {
  const [heroOut, setHeroOut] = useState(false);
  const [finalIn, setFinalIn] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("buy-hero");
    const final = document.getElementById("buy-final");
    if (!hero || typeof IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) setHeroOut(!entry.isIntersecting && entry.boundingClientRect.top < 0);
        if (entry.target === final) setFinalIn(entry.isIntersecting);
      }
    });
    observer.observe(hero);
    if (final) observer.observe(final);
    return () => observer.disconnect();
  }, []);

  const visible = heroOut && !finalIn;
  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-[var(--z-sticky)] flex items-center gap-4 bg-paper px-[var(--gutter)] pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[var(--shadow-sheet)] transition-transform duration-[var(--d-base)] lg:hidden ${visible ? "translate-y-0" : "translate-y-full"}`}
    >
      <p className="min-w-0 flex-1 truncate font-semibold">{name}</p>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
