import { describe, expect, it } from "vitest";
import { dequeue, enqueue, flushQueue, hasPendingCompletion, parseQueue } from "./progress-queue";

describe("progress queue", () => {
  it("keeps one entry per lesson: completion sticky, latest position", () => {
    let q = enqueue([], "c", "l1", { position: 30 }, 1);
    q = enqueue(q, "c", "l1", { completed: true }, 2);
    q = enqueue(q, "c", "l1", { position: 90 }, 3);
    expect(q).toEqual([{ course: "c", lesson: "l1", completed: true, position: 90, at: 3 }]);
    expect(hasPendingCompletion(q, "c", "l1")).toBe(true);
    expect(hasPendingCompletion(dequeue(q, "c", "l1"), "c", "l1")).toBe(false);
  });

  it("keeps failed writes queued", async () => {
    const q = [enqueue([], "c", "a", { completed: true }, 1)[0]!, enqueue([], "c", "b", { completed: true }, 1)[0]!];
    const { remaining, sent } = await flushQueue(q, async (w) => {
      if (w.lesson === "b") throw new Error("offline");
    });
    expect(sent.map((w) => w.lesson)).toEqual(["a"]);
    expect(remaining.map((w) => w.lesson)).toEqual(["b"]);
  });

  it("ignores corrupt storage", () => {
    expect(parseQueue("not json")).toEqual([]);
    expect(parseQueue('[{"course":1}]')).toEqual([]);
    expect(parseQueue(null)).toEqual([]);
  });
});
