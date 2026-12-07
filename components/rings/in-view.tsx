"use client";

import { useEffect, useRef } from "react";

/**
 * Shared motion fallback (docs/design-spec.md 2.5, 2.7). On mount it sets
 * `data-motion="ready"` (unless the visitor prefers reduced motion or has
 * Save-Data on); when an IntersectionObserver sees `threshold` of the element
 * it sets `data-inview`, once. CSS only applies the "before" state under
 * `[data-motion="ready"]:not([data-inview])`, so without JS the server HTML
 * (the final state) is what people see.
 */
export function InView({
  threshold = 0.5,
  className,
  children,
  as: Tag = "div",
}: {
  threshold?: number;
  className?: string;
  children: React.ReactNode;
  as?: "div" | "section" | "figure";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    el.dataset.motion = "ready";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.dataset.inview = "";
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} className={className}>
      {children}
    </Tag>
  );
}
