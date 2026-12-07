"use client";

import { useEffect } from "react";
import { track, type LessonAnalytics } from "@/lib/analytics/events";

/**
 * Records "lesson opened" once after the page loads (not during render).
 * analytics: lesson_start the first time a member opens the lesson.
 */
export function RecordLessonOpen({ action, firstOpen, analytics }: { action: () => Promise<void>; firstOpen: boolean; analytics: LessonAnalytics }) {
  useEffect(() => {
    action()
      .then(() => {
        if (firstOpen) track("lesson_start", analytics);
      })
      .catch(() => {
        // Progress is best-effort here; the member can still read the lesson.
      });
  }, [action, firstOpen, analytics]);
  return null;
}
