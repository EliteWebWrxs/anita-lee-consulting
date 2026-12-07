import { afterEach, describe, expect, it, vi } from "vitest";
import { hasText, isRenderable, isSlotRenderable, parseNeeded, showNeeded, stripNeeded } from "./needed";

describe("parseNeeded", () => {
  it("splits text and markers", () => {
    expect(parseNeeded("Not sure where to start. [NEEDED: Anita's one-line meaning of Align]")).toEqual([
      { kind: "text", text: "Not sure where to start." },
      { kind: "needed", note: "Anita's one-line meaning of Align" },
    ]);
  });

  it("handles marker-only, plain and empty values", () => {
    expect(parseNeeded("[NEEDED: Day 1 focus, one line]")).toEqual([{ kind: "needed", note: "Day 1 focus, one line" }]);
    expect(parseNeeded("$97")).toEqual([{ kind: "text", text: "$97" }]);
    expect(parseNeeded("")).toEqual([]);
    expect(parseNeeded(null)).toEqual([]);
  });

  it("keeps text on both sides of a marker", () => {
    expect(parseNeeded("Before [NEEDED: x] after")).toEqual([
      { kind: "text", text: "Before" },
      { kind: "needed", note: "x" },
      { kind: "text", text: "after" },
    ]);
  });

  it("knows whether a slot renders in each mode", () => {
    expect(hasText("[NEEDED: dates]")).toBe(false);
    expect(isRenderable("[NEEDED: dates]", false)).toBe(false);
    expect(isRenderable("[NEEDED: dates]", true)).toBe(true);
    expect(isRenderable("$197, includes live Q&A", false)).toBe(true);
    expect(stripNeeded("Ready to structure it. [NEEDED: meaning]")).toBe("Ready to structure it.");
  });
});

describe("showNeeded", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("shows markers in development and hides them in production", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(showNeeded()).toBe(true);
    vi.stubEnv("NODE_ENV", "production");
    expect(showNeeded()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_SHOW_NEEDED", "on");
    expect(showNeeded()).toBe(true);
  });
});

describe("isSlotRenderable", () => {
  it("drops broken sentences in production only", () => {
    expect(isSlotRenderable("About [NEEDED: minutes] each day", false)).toBe(false);
    expect(isSlotRenderable("Live Q&A: [NEEDED: when]", false)).toBe(false);
    expect(isSlotRenderable("Training only. [NEEDED: confirm]", false)).toBe(true);
    expect(isSlotRenderable("[NEEDED: x]", false)).toBe(false);
    expect(isSlotRenderable("About [NEEDED: minutes] each day", true)).toBe(true);
  });
});

describe("bare [NEEDED] markers", () => {
  it("treats [NEEDED] without a note as a marker, not text", () => {
    expect(parseNeeded("[NEEDED]")).toEqual([{ kind: "needed", note: "" }]);
    expect(isRenderable("[NEEDED]", false)).toBe(false);
    expect(stripNeeded("Day 1 [NEEDED]")).toBe("Day 1");
  });
});
