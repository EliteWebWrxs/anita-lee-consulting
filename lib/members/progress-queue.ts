/**
 * Offline-first progress writes (docs/design-spec.md 6.5 "Queue"). Writes are
 * optimistic, kept in localStorage (`alc-progress-queue`) and retried on the
 * `online` event and on the next page load. One entry per lesson: completion
 * is sticky, the video position keeps the latest value. Pure functions; the
 * browser wiring lives in components/members/use-progress-queue.ts.
 */

export const QUEUE_KEY = "alc-progress-queue";
const MAX_ENTRIES = 50;

export type ProgressChange = { completed?: boolean; position?: number };
export type QueuedWrite = { course: string; lesson: string; completed?: true; position?: number; at: number };

export function enqueue(queue: QueuedWrite[], course: string, lesson: string, change: ProgressChange, now = Date.now()): QueuedWrite[] {
  const existing = queue.find((entry) => entry.course === course && entry.lesson === lesson);
  const merged: QueuedWrite = {
    course,
    lesson,
    at: now,
    ...((existing?.completed || change.completed) && { completed: true as const }),
    ...(change.position !== undefined ? { position: change.position } : existing?.position !== undefined ? { position: existing.position } : {}),
  };
  const rest = queue.filter((entry) => entry !== existing);
  return [...rest, merged].slice(-MAX_ENTRIES);
}

/** Removes an entry (e.g. Undo before it was sent). */
export function dequeue(queue: QueuedWrite[], course: string, lesson: string): QueuedWrite[] {
  return queue.filter((entry) => !(entry.course === course && entry.lesson === lesson));
}

export function hasPendingCompletion(queue: QueuedWrite[], course: string, lesson: string): boolean {
  return queue.some((entry) => entry.course === course && entry.lesson === lesson && entry.completed);
}

/** Sends every entry in order; failed entries stay queued. */
export async function flushQueue(
  queue: QueuedWrite[],
  send: (write: QueuedWrite) => Promise<void>,
): Promise<{ remaining: QueuedWrite[]; sent: QueuedWrite[] }> {
  const remaining: QueuedWrite[] = [];
  const sent: QueuedWrite[] = [];
  for (const write of queue) {
    try {
      await send(write);
      sent.push(write);
    } catch {
      remaining.push(write);
    }
  }
  return { remaining, sent };
}

export function parseQueue(raw: string | null): QueuedWrite[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (entry): entry is QueuedWrite =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as QueuedWrite).course === "string" &&
        typeof (entry as QueuedWrite).lesson === "string" &&
        typeof (entry as QueuedWrite).at === "number",
    );
  } catch {
    return [];
  }
}
