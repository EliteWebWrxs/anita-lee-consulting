/**
 * Shared ring geometry (docs/design-spec.md 2.1). Every ring uses
 * viewBox 0 0 120 120, centre (60, 60), main radius 52, starting at
 * 12 o'clock and running clockwise. Pure functions, unit-tested.
 */

export const VIEWBOX = "0 0 120 120";
export const CENTER = 60;
export const RADIUS = 52;

export function circumference(r: number = RADIUS): number {
  return 2 * Math.PI * r;
}

/** C for the main radius, 326.73 (rounded to 2 decimals for stable markup). */
export const C = round2(circumference());

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Clamped, rounded percentage. A started course always shows a sliver (2%). */
export function progressShown(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return v > 0 && v < 2 ? 2 : v;
}

/** Percentage done from counts: Math.round(done / total * 100); 0 when total is 0. */
export function progressValue(done: number, total: number): number {
  if (!Number.isFinite(done) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
}

/** stroke-dashoffset for a progress fill. */
export function progressOffset(value: number, c: number = C): number {
  return round2(c * (1 - progressShown(value) / 100));
}

export type Segment = { index: number; length: number; gapLength: number; offset: number };

/**
 * Segments of a segmented ring (2.3): n segments with gap g (3 for n <= 5,
 * 2 for n > 5). L = C/n - g; segment i has dasharray `L (C - L)` and
 * dashoffset -(i * C/n + g/2).
 */
export function segments(n: number, r: number = RADIUS): Segment[] {
  if (!Number.isInteger(n) || n < 1) return [];
  const c = circumference(r);
  const g = n <= 5 ? 3 : 2;
  const step = c / n;
  const length = step - g;
  return Array.from({ length: n }, (_, index) => ({
    index,
    length: round2(length),
    gapLength: round2(c - length),
    offset: round2(-(index * step + g / 2)),
  }));
}

/** Point on a ring at angle (degrees, 0 = 3 o'clock, clockwise positive in SVG). */
export function pointAt(angleDeg: number, r: number = RADIUS): { x: number; y: number } {
  const t = (angleDeg * Math.PI) / 180;
  return { x: round2(CENTER + r * Math.cos(t)), y: round2(CENTER + r * Math.sin(t)) };
}

/** The five challenge points (2.4): theta_i = -90 + i * 72 degrees. */
export function challengePoints(count = 5): { x: number; y: number }[] {
  return Array.from({ length: count }, (_, i) => pointAt(-90 + i * (360 / count)));
}

/** Fill value for the challenge ring: (reached - 1) / 5 * 100; all five reached = 80. */
export function challengeFill(reached: number, count = 5): number {
  if (reached <= 1) return 0;
  return Math.round(((Math.min(reached, count) - 1) / count) * 100);
}

/**
 * Position of an HTML label outside a ring, as CSS percentages of the ring box
 * (2.3): radius in viewBox units, angle in degrees.
 */
export function labelPosition(angleDeg: number, radiusUnits: number): { left: string; top: string } {
  const t = (angleDeg * Math.PI) / 180;
  const k = (radiusUnits / CENTER) * 50;
  return { left: `${round2(50 + k * Math.cos(t))}%`, top: `${round2(50 + k * Math.sin(t))}%` };
}

/** Align / Build / Create arc centres with start angle -210 (2.3). */
export const ABC_ARCS = [
  { key: "align", angle: -150 },
  { key: "build", angle: -30 },
  { key: "create", angle: 90 },
] as const;

export type ArcKey = (typeof ABC_ARCS)[number]["key"];

/**
 * Where the mirror sits inside an object-fit: cover box, in box units where
 * the box width is `boxWidthUnits` (viewBox "0 0 W H"). The image focal data
 * are fractions of the original image. `positionY` is the CSS
 * object-position y fraction (0..1). Used for HERO_MIRROR (5.1).
 */
export function mirrorInBox(
  image: { aspect: number; cx: number; cy: number; r: number },
  box: { aspect: number; widthUnits: number; positionX?: number; positionY?: number },
): { viewBox: string; cx: number; cy: number; r: number } {
  const W = box.widthUnits;
  const H = W / box.aspect;
  // Cover scale: image fills the box in both directions.
  const imgW = image.aspect >= box.aspect ? H * image.aspect : W;
  const imgH = imgW / image.aspect;
  const dx = (imgW - W) * (box.positionX ?? 0.5);
  const dy = (imgH - H) * (box.positionY ?? 0.5);
  return {
    viewBox: `0 0 ${round2(W)} ${round2(H)}`,
    cx: round2(image.cx * imgW - dx),
    cy: round2(image.cy * imgH - dy),
    r: round2(image.r * imgW),
  };
}
