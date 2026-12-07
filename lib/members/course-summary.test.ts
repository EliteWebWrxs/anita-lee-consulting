import { describe, expect, it } from "vitest";
import type { CourseOutline } from "@/lib/courses/types";
import { inactiveCourses, pickResumeCourse, summarizeCourse } from "./course-summary";

const outline: CourseOutline = {
  _id: "course-a",
  title: "Course A",
  slug: "course-a",
  modules: [
    {
      _id: "m1",
      title: "One",
      summary: null,
      lessons: [
        { _id: "l1", title: "L1", slug: "l1", summary: null },
        { _id: "l2", title: "L2", slug: "l2", summary: null },
      ],
    },
    { _id: "m2", title: "Two", summary: null, lessons: [{ _id: "l3", title: "L3", slug: "l3", summary: null }] },
  ],
} as CourseOutline;

const row = (lesson_key: string, completed: boolean, seconds = 0) => ({
  course_key: "course-a",
  lesson_key,
  completed_at: completed ? "2026-12-01T00:00:00Z" : null,
  last_position_seconds: seconds,
});

describe("summarizeCourse", () => {
  it("is not started with no progress", () => {
    const s = summarizeCourse(outline, [], undefined);
    expect(s).toMatchObject({ state: "not-started", done: 0, total: 3, percent: 0, resumeModule: 1 });
    expect(s?.resume?._id).toBe("l1");
  });

  it("resumes the last opened lesson with its saved position", () => {
    const s = summarizeCourse(outline, [row("l1", true), row("l3", false, 75)], {
      course_key: "course-a",
      last_lesson_key: "l3",
      completed_at: null,
      last_opened_at: "2026-12-02T00:00:00Z",
    });
    expect(s).toMatchObject({ state: "in-progress", done: 1, percent: 33, resumeModule: 2, resumeSeconds: 75 });
  });

  it("is complete when every lesson is done", () => {
    const s = summarizeCourse(outline, [row("l1", true), row("l2", true), row("l3", true)], undefined);
    expect(s).toMatchObject({ state: "complete", percent: 100 });
  });

  it("returns null without a published outline", () => {
    expect(summarizeCourse(undefined, [], undefined)).toBeNull();
  });
});

describe("pickResumeCourse", () => {
  it("prefers the most recently opened unfinished course", () => {
    const a = summarizeCourse(outline, [], undefined)!;
    const b = { ...a, key: "b", lastOpenedAt: "2026-12-05" };
    const done = { ...a, key: "c", state: "complete" as const, lastOpenedAt: "2026-12-06" };
    expect(pickResumeCourse([a, b, done])?.key).toBe("b");
    expect(pickResumeCourse([done])).toBeNull();
  });
});

describe("inactiveCourses", () => {
  const titles = new Map([["x", "X"]]);
  it("maps disputes to paused, refunds to revoked and past expiry to expired", () => {
    const now = Date.parse("2026-12-07T00:00:00Z");
    const result = inactiveCourses(
      [
        { course_key: "x", revoked_at: "2026-11-01", revoke_reason: "disputed", expires_at: null },
        { course_key: "y", revoked_at: "2026-11-01", revoke_reason: "refunded", expires_at: null },
        { course_key: "z", revoked_at: null, revoke_reason: null, expires_at: "2026-12-01T00:00:00Z" },
        { course_key: "future", revoked_at: null, revoke_reason: null, expires_at: "2027-01-01T00:00:00Z" },
      ],
      new Set(),
      titles,
      now,
    );
    expect(result.map((r) => [r.key, r.reason])).toEqual([
      ["x", "paused"],
      ["y", "revoked"],
      ["z", "expired"],
    ]);
    expect(result[0]?.title).toBe("X");
  });

  it("never lists a course that still has live access", () => {
    expect(inactiveCourses([{ course_key: "x", revoked_at: "2026-11-01", revoke_reason: "refunded", expires_at: null }], new Set(["x"]), titles)).toEqual([]);
  });
});
