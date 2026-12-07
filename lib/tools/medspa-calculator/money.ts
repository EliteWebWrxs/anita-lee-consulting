/**
 * Integer-cent helpers. All calculator money is whole cents (safe integers)
 * so sums are exact; the only rounding happens in the helpers below.
 */

/** Dollars (as typed) to whole cents, rounding half away from zero. */
export function dollarsToCents(dollars: number): number {
  return Math.sign(dollars) * Math.round(scaleBy100(Math.abs(dollars)));
}

/** Percent (e.g. 2.9) to whole basis points (290). */
export function percentToBasisPoints(percent: number): number {
  return Math.round(scaleBy100(percent));
}

/**
 * x * 100 with binary float noise removed, so 1.005 becomes 100.5 (not
 * 100.49999999999999) and rounds the way a person expects.
 */
function scaleBy100(x: number): number {
  return Number.parseFloat((x * 100).toPrecision(12));
}

/**
 * round(a * b / d) for non-negative integers, half rounds up.
 * BigInt keeps the intermediate product exact beyond 2^53.
 */
export function mulDivRound(a: number, b: number, d: number): number {
  assertNonNegativeInts(a, b, d);
  const big = BigInt(a) * BigInt(b);
  const div = BigInt(d);
  return Number((big * BigInt(2) + div) / (div * BigInt(2)));
}

/** ceil(a * b / d) for non-negative integers. */
export function mulDivCeil(a: number, b: number, d: number): number {
  assertNonNegativeInts(a, b, d);
  const big = BigInt(a) * BigInt(b);
  const div = BigInt(d);
  return Number((big + div - BigInt(1)) / div);
}

/** Applies basis points to an amount of cents, rounded to the nearest cent. */
export function applyBasisPoints(cents: number, basisPoints: number): number {
  return mulDivRound(cents, basisPoints, 10_000);
}

/**
 * part / whole as a percent with one decimal place, or null when whole is 0.
 * Display only: band decisions use exact integer comparisons instead.
 */
export function percentOf(part: number, whole: number): number | null {
  if (whole === 0) return null;
  return Math.round((part / whole) * 1000) / 10;
}

function assertNonNegativeInts(...values: number[]): void {
  for (const v of values) {
    if (!Number.isSafeInteger(v) || v < 0) {
      throw new RangeError(`Expected a non-negative safe integer, got ${v}`);
    }
  }
  if (values[values.length - 1] === 0) {
    throw new RangeError("Divisor must be greater than 0");
  }
}
