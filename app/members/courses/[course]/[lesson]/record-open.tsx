"use client";

import { useEffect } from "react";

/** Records "lesson opened" once after the page loads (not during render). */
export function RecordLessonOpen({ action }: { action: () => Promise<void> }) {
  useEffect(() => {
    action().catch(() => {
      // Progress is best-effort here; the member can still read the lesson.
    });
  }, [action]);
  return null;
}
