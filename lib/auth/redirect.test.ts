import { describe, expect, it } from "vitest";
import { safeNextPath } from "./redirect";

describe("safeNextPath", () => {
  it("keeps same-site paths with their query", () => {
    expect(safeNextPath("/members/courses/a/b")).toBe("/members/courses/a/b");
    expect(safeNextPath("/claim/abc?x=1")).toBe("/claim/abc?x=1");
  });

  it("rejects anything that could leave the site", () => {
    for (const value of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "members", "", null, 42]) {
      expect(safeNextPath(value)).toBe("/members");
    }
  });
});
