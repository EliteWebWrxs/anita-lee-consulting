"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { enqueue, flushQueue, parseQueue, type ProgressChange, type QueuedWrite } from "@/lib/members/progress-queue";

export type SaveStatus = "idle" | "saving" | "saved" | "queued" | "failed";

const SLOW_MS = 300;
const SAVED_MS = 2000;
const MAX_AUTO_RETRIES = 3;

/**
 * Browser side of the progress queue: persists to localStorage, flushes on
 * mount (previous page loads) and on `online`, and reports a save status for
 * the lesson action bar. Silent writes (video position) never change the
 * status line on their own.
 */
export function useProgressQueue(storageKey: string, send: (write: QueuedWrite) => Promise<void>) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const sendRef = useRef(send);
  const failures = useRef(0);
  const flushing = useRef(false);
  const visible = useRef(false);
  const flushRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  const read = useCallback(() => parseQueue(window.localStorage.getItem(storageKey)), [storageKey]);
  const store = useCallback(
    (queue: QueuedWrite[]) => {
      if (queue.length === 0) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, JSON.stringify(queue));
    },
    [storageKey],
  );

  const flush = useCallback(async () => {
    if (flushing.current) return;
    const queue = read();
    if (queue.length === 0) return;
    if (!navigator.onLine) {
      if (visible.current) setStatus("queued");
      return;
    }
    flushing.current = true;
    const slow = window.setTimeout(() => visible.current && setStatus("saving"), SLOW_MS);
    const { remaining, sent } = await flushQueue(queue, (write) => sendRef.current(write));
    window.clearTimeout(slow);
    // Keep writes queued meanwhile (another tab or a new write) and drop what was sent.
    const latest = read().filter((entry) => !sent.some((done) => done.course === entry.course && done.lesson === entry.lesson && done.at === entry.at));
    store(latest);
    flushing.current = false;

    if (remaining.length === 0) {
      failures.current = 0;
      if (visible.current) {
        setStatus("saved");
        window.setTimeout(() => setStatus((s) => (s === "saved" ? "idle" : s)), SAVED_MS);
        visible.current = false;
      }
      return;
    }
    if (!navigator.onLine) {
      if (visible.current) setStatus("queued");
      return;
    }
    failures.current += 1;
    if (failures.current >= MAX_AUTO_RETRIES) {
      if (visible.current) setStatus("failed");
      return;
    }
    window.setTimeout(() => void flushRef.current(), 1500 * failures.current);
  }, [read, store]);

  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  const write = useCallback(
    (course: string, lesson: string, change: ProgressChange, options: { silent?: boolean } = {}) => {
      store(enqueue(read(), course, lesson, change));
      if (!options.silent) visible.current = true;
      void flush();
    },
    [flush, read, store],
  );

  const retry = useCallback(() => {
    failures.current = 0;
    visible.current = true;
    void flush();
  }, [flush]);

  const forget = useCallback(
    (course: string, lesson: string) => {
      store(read().filter((entry) => !(entry.course === course && entry.lesson === lesson && entry.completed)));
      visible.current = false;
      setStatus("idle");
    },
    [read, store],
  );

  useEffect(() => {
    const onOnline = () => void flush();
    window.addEventListener("online", onOnline);
    // Writes left from an earlier page load: show them as queued while offline, send them when online.
    if (read().length > 0) {
      visible.current = !navigator.onLine;
      void flush();
    }
    return () => window.removeEventListener("online", onOnline);
  }, [flush, read]);

  return { status, write, retry, forget, read };
}
