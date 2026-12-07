"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { syncLessonProgress } from "@/app/members/courses/[course]/[lesson]/actions";
import { Icon } from "@/components/ui/icon";
import { track, type LessonAnalytics } from "@/lib/analytics/events";
import { buttonClass } from "@/components/ui/button";
import { hasPendingCompletion, parseQueue, QUEUE_KEY, type QueuedWrite } from "@/lib/members/progress-queue";
import { LESSON_COPY } from "@/lib/members/lesson-copy";
import { useProgressQueue, type SaveStatus } from "./use-progress-queue";

export type ProgressTarget = { mode: "live"; course: string; lesson: string } | { mode: "preview"; course: string; lesson: string };

export const PREVIEW_QUEUE_KEY = "alc-progress-queue-preview";

/** Preview: no server. Succeeds after a short delay when online, fails when offline. */
const previewSend = () =>
  new Promise<void>((resolve, reject) => window.setTimeout(() => (navigator.onLine ? resolve() : reject(new Error("offline"))), 500));

const liveSend = async (write: QueuedWrite) => {
  await syncLessonProgress(write.course, write.lesson, { completed: write.completed === true, position: write.position });
};

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

/** Shares the queue with the video player on the same page. */
export function useLessonProgress(target: ProgressTarget) {
  return useProgressQueue(target.mode === "preview" ? PREVIEW_QUEUE_KEY : QUEUE_KEY, target.mode === "preview" ? previewSend : liveSend);
}

function StatusLine({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-5 items-center text-small">
      {status === "saving" && <span className="text-(--m-text-muted)">{LESSON_COPY.saving}</span>}
      {status === "saved" && (
        <span className="flex items-center gap-1.5 text-(--m-text-muted)">
          <Icon name="check" size={16} />
          {LESSON_COPY.saved}
        </span>
      )}
      {status === "queued" && (
        <span className="flex items-center gap-1.5 text-(--m-accent)">
          <Icon name="offline" size={16} />
          {LESSON_COPY.queued}
        </span>
      )}
      {status === "failed" && (
        <button type="button" onClick={onRetry} className="flex min-h-11 items-center gap-1.5 font-semibold text-(--m-error)">
          <Icon name="error" size={16} />
          {LESSON_COPY.failedRetry}
        </button>
      )}
    </div>
  );
}

/**
 * Fixed lesson action bar (docs/design-spec.md 6.5). Replaces the tab bar on
 * lesson routes. "Mark complete" is optimistic: the bar moves to Done at once
 * and the write goes through the offline queue. `canUndo` needs an "unmark"
 * server action; the live page passes false until one exists (spec: omit Undo).
 */
export function LessonActionBar({
  target,
  initialDone,
  nextHref,
  finishHref,
  canUndo,
  analytics,
}: {
  target: ProgressTarget;
  analytics?: LessonAnalytics;
  initialDone: boolean;
  nextHref: string | null;
  finishHref: string;
  canUndo: boolean;
}) {
  const { status, write, retry, forget } = useLessonProgress(target);
  const storageKey = target.mode === "preview" ? PREVIEW_QUEUE_KEY : QUEUE_KEY;
  // A completion still waiting in the queue (e.g. saved offline before a reload) starts in Done.
  const pending = useSyncExternalStore(
    subscribeStorage,
    () => hasPendingCompletion(parseQueue(window.localStorage.getItem(storageKey)), target.course, target.lesson),
    () => false,
  );
  const [override, setOverride] = useState<boolean | null>(null);
  const done = override ?? (initialDone || pending);
  const [animate, setAnimate] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const completing = useRef(false);
  const markComplete = useCallback(() => {
    setOverride(true);
    setAnimate(true);
    write(target.course, target.lesson, { completed: true });
    completing.current = true;
  }, [target.course, target.lesson, write]);

  // analytics: lesson_complete once the completion is saved (not on the optimistic tap).
  useEffect(() => {
    if (status !== "saved" || !completing.current) return;
    completing.current = false;
    if (analytics) track("lesson_complete", analytics);
  }, [status, analytics]);

  const undo = useCallback(() => {
    forget(target.course, target.lesson);
    completing.current = false;
    setOverride(false);
    setAnimate(false);
    setToast(LESSON_COPY.undoToast);
  }, [forget, target.course, target.lesson]);

  return (
    <div className="lesson-action-bar fixed inset-x-0 bottom-0 z-(--z-bottombar) border-t border-(--m-sheet-border) bg-(--m-surface) px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-(--m-sheet-shadow) lg:sticky lg:bottom-0 lg:mt-10 lg:pt-2 lg:pb-2">
      <StatusLine status={status} onRetry={retry} />
      {!done ? (
        <button type="button" onClick={markComplete} className={buttonClass({ variant: "primary", size: "lg", className: "mt-1 w-full lg:mt-0" })}>
          {LESSON_COPY.markComplete}
        </button>
      ) : (
        <div className="mt-1 flex items-center gap-3 lg:mt-0">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3">
            <span className="flex items-center gap-1.5 font-semibold text-(--m-primary)">
              <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" focusable="false" className={animate ? "check-draw" : undefined}>
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="square" pathLength={1} />
              </svg>
              {LESSON_COPY.completed}
            </span>
            {canUndo && (
              <button type="button" onClick={undo} className="min-h-11 text-small font-semibold text-(--m-primary) underline underline-offset-[0.18em]">
                {LESSON_COPY.undo}
              </button>
            )}
          </div>
          <Link href={nextHref ?? finishHref} className={buttonClass({ variant: "primary", size: "lg", className: "w-[60%] shrink-0" })}>
            {nextHref ? LESSON_COPY.nextLesson : LESSON_COPY.finishCourse}
          </Link>
        </div>
      )}
      <p role="status" className="pointer-events-none fixed inset-x-4 bottom-[calc(96px+env(safe-area-inset-bottom))] flex justify-center">
        {toast && <span className="bg-(--m-text) px-4 py-3 text-small text-(--m-bg)">{toast}</span>}
      </p>
    </div>
  );
}
