"use client";

import { track } from "@/lib/analytics/events";

/** A free resource download link that sends resource_download on click (analytics-plan). */
export function TrackedDownload({ href, resourceId, className, children }: { href: string; resourceId: string; className?: string; children: React.ReactNode }) {
  const fileType = href.split("?")[0]?.split(".").pop()?.toLowerCase() ?? "file";
  return (
    <a href={href} download className={className} onClick={() => track("resource_download", { resource_id: resourceId, file_type: fileType })}>
      {children}
    </a>
  );
}
