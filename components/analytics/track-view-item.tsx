"use client";

import { useEffect, useRef } from "react";
import { track, type AnalyticsItem } from "@/lib/analytics/events";

/** view_item once per page view on the challenge and course sales pages (analytics-plan 9.5). Renders nothing. */
export function TrackViewItem({ items }: { items: AnalyticsItem[] }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    track("view_item", { items });
  }, [items]);
  return null;
}
