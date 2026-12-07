import { describe, expect, it } from "vitest";
import {
  C,
  challengeFill,
  challengePoints,
  circumference,
  labelPosition,
  mirrorInBox,
  progressOffset,
  progressShown,
  progressValue,
  segments,
} from "./geometry";
import { HERO_MIRROR, HERO_MIRROR_GAP, rimArc } from "./mirror-trace";

describe("ring geometry", () => {
  it("uses C = 2πr = 326.73 for r = 52", () => {
    expect(C).toBe(326.73);
    expect(circumference(48)).toBeCloseTo(301.59, 2);
  });

  it("derives progress from counts", () => {
    expect(progressValue(0, 12)).toBe(0);
    expect(progressValue(4, 12)).toBe(33);
    expect(progressValue(12, 12)).toBe(100);
    expect(progressValue(3, 0)).toBe(0);
    expect(progressValue(13, 12)).toBe(100);
  });

  it("clamps, rounds and shows a 2% sliver for a started course", () => {
    expect(progressShown(-5)).toBe(0);
    expect(progressShown(0)).toBe(0);
    expect(progressShown(0.6)).toBe(2);
    expect(progressShown(1)).toBe(2);
    expect(progressShown(64.5)).toBe(65);
    expect(progressShown(140)).toBe(100);
    expect(progressShown(Number.NaN)).toBe(0);
  });

  it("matches the reference drawing's dash offsets", () => {
    expect(progressOffset(65)).toBe(114.36);
    expect(progressOffset(0)).toBe(326.73);
    expect(progressOffset(100)).toBe(0);
  });

  it("splits 11 quiz segments with a 2-unit gap (ring-reference.svg)", () => {
    const s = segments(11);
    expect(s).toHaveLength(11);
    expect(s[0]?.length).toBe(27.7);
    expect(s[0]?.gapLength).toBeCloseTo(299.03, 1);
    expect(s[0]?.offset).toBe(-1);
    expect(s[1]?.offset).toBe(-30.7);
    expect(s[10]?.offset).toBeCloseTo(-298, 1);
  });

  it("uses a 3-unit gap for 5 or fewer segments", () => {
    const s = segments(3);
    expect(s[0]?.length).toBeCloseTo(326.73 / 3 - 3, 1);
    expect(s[0]?.offset).toBe(-1.5);
    expect(segments(0)).toEqual([]);
  });

  it("places the five challenge points at -90 + i·72 degrees", () => {
    // Spec 2.4 lists (10.54, 43.93) for the last point; 60 - 52·cos 18° = 10.546.
    const expected = [
      [60, 8],
      [109.46, 43.93],
      [90.57, 102.07],
      [29.43, 102.07],
      [10.54, 43.93],
    ];
    challengePoints().forEach((p, i) => {
      expect(p.x).toBeCloseTo(expected[i]![0]!, 1);
      expect(p.y).toBeCloseTo(expected[i]![1]!, 1);
    });
  });

  it("fills the challenge ring to the last reached point; all five = 80%", () => {
    expect(challengeFill(1)).toBe(0);
    expect(challengeFill(3)).toBe(40);
    expect(challengeFill(5)).toBe(80);
  });

  it("positions HTML labels outside the ring", () => {
    expect(labelPosition(90, 70)).toEqual({ left: "50%", top: "108.33%" });
    expect(labelPosition(-90, 70).top).toBe("-8.33%");
  });

  it("maps the hero mirror into each crop box", () => {
    const native = mirrorInBox({ aspect: 0.75, cx: 0.625, cy: 0.17, r: 0.246 }, { aspect: 0.75, widthUnits: 120 });
    // The spec's table for the 3:4 box with its original focal values.
    expect(native).toEqual({ viewBox: "0 0 120 160", cx: 75, cy: 27.2, r: 29.52 });
    const crop = mirrorInBox({ aspect: 0.75, cx: 0.625, cy: 0.17, r: 0.246 }, { aspect: 0.8, widthUnits: 100, positionY: 0.12 });
    expect(crop.viewBox).toBe("0 0 100 125");
    expect(crop.cx).toBe(62.5);
    expect(crop.cy).toBeCloseTo(21.67, 2);
    expect(HERO_MIRROR.native34.viewBox).toBe("0 0 120 160");
  });
});

describe("mirror rim arc", () => {
  it("leaves out the stretch behind Anita's head and measures the drawn length", () => {
    const { d, length } = rimArc(50, 50, 10);
    const gap = HERO_MIRROR_GAP.to - HERO_MIRROR_GAP.from;
    expect(d.startsWith("M ")).toBe(true);
    expect(d).toContain(" A 10 10 0 1 1 ");
    expect(length).toBeCloseTo(((360 - gap) / 360) * 2 * Math.PI * 10, 1);
  });
});
