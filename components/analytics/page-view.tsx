"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics/events";
import { pageLocation, shouldTrackPath } from "@/lib/analytics/page-location";

/**
 * Manual page_view on first load and every client navigation (analytics-plan
 * 9.2), plus one when consent is granted on the current page. Skipped inside
 * an iframe (Sanity Presentation / draft preview). track() is a no-op without
 * consent or GA.
 */
export function AnalyticsPageView() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const last = useRef<string | null>(null);

  useEffect(() => {
    const send = () => {
      if (window.self !== window.top || !shouldTrackPath(pathname)) return;
      const location = pageLocation(window.location.origin, pathname, search ? `?${search}` : "");
      // Strict Mode runs effects twice in development: one page_view per location.
      if (last.current === location) return;
      if (document.documentElement.dataset.consent !== "granted") return;
      last.current = location;
      track("page_view", { page_location: location, page_title: document.title });
    };
    send();
    const root = document.documentElement;
    const observer = new MutationObserver(send);
    observer.observe(root, { attributes: true, attributeFilter: ["data-consent"] });
    return () => observer.disconnect();
  }, [pathname, search]);

  return null;
}
