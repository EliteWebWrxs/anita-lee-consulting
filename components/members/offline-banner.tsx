"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";
import { LESSON_COPY } from "@/lib/members/lesson-copy";
import { Alert } from "@/components/ui/alert";

const subscribe = (callback: () => void) => {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
};

/** "You're offline…" banner under the top bar (6.1). Renders nothing online and on the server. */
export function OfflineBanner() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  if (online) return null;
  return (
    <Alert role="status" className="gap-2 px-6 py-3 text-small [[data-theme=dark]_&]:border-l-4 [[data-theme=dark]_&]:border-brass">
      <Icon name="offline" size={20} />
      {LESSON_COPY.offlineBanner}
    </Alert>
  );
}
