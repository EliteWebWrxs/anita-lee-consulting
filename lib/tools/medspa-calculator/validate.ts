import { dollarsToCents, percentToBasisPoints } from "./money";
import type {
  CalculatorInput,
  FixedCostKey,
  ProviderCompensationInput,
  ServiceInput,
} from "./types";

/**
 * Input limits. They stop typos (an extra zero, a pasted phone number) from
 * producing silly results, and keep every intermediate value a safe integer.
 * They are sanity caps, not industry figures.
 */
export const LIMITS = {
  maxServices: 30,
  maxServiceNameLength: 80,
  maxPriceDollars: 50_000,
  maxMonthlyVolume: 5_000,
  maxConsumableCostDollars: 50_000,
  maxHourlyRateDollars: 10_000,
  /** 24 hours x 31 days. */
  maxHoursPerMonth: 744,
  maxPercent: 100,
  maxFixedCostDollars: 1_000_000,
} as const;

export const FIXED_COST_KEYS = [
  "rent",
  "medicalDirectorFee",
  "insurance",
  "software",
  "marketing",
  "other",
  "loanPayment",
] as const satisfies readonly FixedCostKey[];

export type ValidationErrorCode =
  | "invalid-type"
  | "invalid-number"
  | "too-many-services"
  | "unknown-compensation-model";

export type ValidationError = {
  /** Dotted path to the field, e.g. "services.0.price". */
  path: string;
  code: ValidationErrorCode;
  message: string;
};

export type AdjustmentCode = "clamped-to-min" | "clamped-to-max" | "rounded";

/** A value we changed instead of rejecting, so the UI can say so. */
export type Adjustment = {
  path: string;
  code: AdjustmentCode;
  from: number;
  to: number;
};

export type ValidationResult =
  | { ok: true; input: CalculatorInput; adjustments: Adjustment[] }
  | { ok: false; errors: ValidationError[] };

type Ctx = { errors: ValidationError[]; adjustments: Adjustment[] };

/**
 * Validates and normalises raw form values (see `CalculatorFormValues`).
 *
 * Rules:
 * - Numbers may be numbers or numeric strings (form fields give strings).
 *   Thousands separators and a leading "$" or trailing "%" are accepted.
 * - Blank, null or missing numbers count as 0.
 * - Text, NaN and Infinity are errors.
 * - Negative values are clamped to 0; values over a limit are clamped to
 *   the limit. Both are reported in `adjustments`.
 * - Volumes and hours are rounded to whole numbers (reported).
 * - Money is converted to whole cents, percents to basis points.
 */
export function validateCalculatorInput(raw: unknown): ValidationResult {
  const ctx: Ctx = { errors: [], adjustments: [] };
  const root = isRecord(raw) ? raw : undefined;
  if (!root) {
    return {
      ok: false,
      errors: [{ path: "", code: "invalid-type", message: "Expected an object." }],
    };
  }

  const services = readServices(root.services, ctx);
  const providerCompensation = readCompensation(root.providerCompensation, ctx);
  const fixedCostsCents = readFixedCosts(root.fixedCosts, ctx);
  const paymentProcessingBasisPoints = percentToBasisPoints(
    readNumber(root.paymentProcessingPercent, "paymentProcessingPercent", LIMITS.maxPercent, ctx),
  );

  if (ctx.errors.length > 0 || !services || !providerCompensation || !fixedCostsCents) {
    return { ok: false, errors: ctx.errors };
  }
  return {
    ok: true,
    input: { services, providerCompensation, fixedCostsCents, paymentProcessingBasisPoints },
    adjustments: ctx.adjustments,
  };
}

function readServices(value: unknown, ctx: Ctx): ServiceInput[] | undefined {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    ctx.errors.push({ path: "services", code: "invalid-type", message: "Services must be a list." });
    return undefined;
  }
  if (value.length > LIMITS.maxServices) {
    ctx.errors.push({
      path: "services",
      code: "too-many-services",
      message: `Enter up to ${LIMITS.maxServices} services.`,
    });
    return undefined;
  }

  const seenIds = new Set<string>();
  const result: ServiceInput[] = [];
  value.forEach((item: unknown, index) => {
    const path = `services.${index}`;
    if (!isRecord(item)) {
      ctx.errors.push({ path, code: "invalid-type", message: "Each service must be an object." });
      return;
    }
    const fallbackId = `service-${index + 1}`;
    const rawId = typeof item.id === "string" ? item.id.trim() : "";
    const id = rawId && !seenIds.has(rawId) ? rawId : fallbackId;
    seenIds.add(id);

    const rawName = typeof item.name === "string" ? item.name.trim() : "";
    const name = (rawName || `Service ${index + 1}`).slice(0, LIMITS.maxServiceNameLength);

    result.push({
      id,
      name,
      priceCents: dollarsToCents(readNumber(item.price, `${path}.price`, LIMITS.maxPriceDollars, ctx)),
      monthlyVolume: readWholeNumber(item.monthlyVolume, `${path}.monthlyVolume`, LIMITS.maxMonthlyVolume, ctx),
      consumableCostCents: dollarsToCents(
        readNumber(item.consumableCost, `${path}.consumableCost`, LIMITS.maxConsumableCostDollars, ctx),
      ),
    });
  });
  return result;
}

function readCompensation(value: unknown, ctx: Ctx): ProviderCompensationInput | undefined {
  if (value === undefined || value === null) return { model: "none" };
  if (!isRecord(value)) {
    ctx.errors.push({
      path: "providerCompensation",
      code: "invalid-type",
      message: "Provider compensation must be an object.",
    });
    return undefined;
  }
  switch (value.model) {
    case "none":
      return { model: "none" };
    case "hourly":
      return {
        model: "hourly",
        hourlyRateCents: dollarsToCents(
          readNumber(value.hourlyRate, "providerCompensation.hourlyRate", LIMITS.maxHourlyRateDollars, ctx),
        ),
        hoursPerMonth: readWholeNumber(
          value.hoursPerMonth,
          "providerCompensation.hoursPerMonth",
          LIMITS.maxHoursPerMonth,
          ctx,
        ),
      };
    case "percent":
      return {
        model: "percent",
        basisPoints: percentToBasisPoints(
          readNumber(
            value.percentOfServiceRevenue,
            "providerCompensation.percentOfServiceRevenue",
            LIMITS.maxPercent,
            ctx,
          ),
        ),
      };
    default:
      ctx.errors.push({
        path: "providerCompensation.model",
        code: "unknown-compensation-model",
        message: 'Choose "none", "hourly" or "percent".',
      });
      return undefined;
  }
}

function readFixedCosts(value: unknown, ctx: Ctx): Record<FixedCostKey, number> | undefined {
  if (value !== undefined && value !== null && !isRecord(value)) {
    ctx.errors.push({ path: "fixedCosts", code: "invalid-type", message: "Fixed costs must be an object." });
    return undefined;
  }
  const source = isRecord(value) ? value : {};
  const out = {} as Record<FixedCostKey, number>;
  for (const key of FIXED_COST_KEYS) {
    out[key] = dollarsToCents(readNumber(source[key], `fixedCosts.${key}`, LIMITS.maxFixedCostDollars, ctx));
  }
  return out;
}

/** Reads a number in [0, max]. Returns 0 after recording an error. */
function readNumber(value: unknown, path: string, max: number, ctx: Ctx): number {
  const parsed = parseLooseNumber(value);
  if (parsed === undefined) {
    ctx.errors.push({ path, code: "invalid-number", message: "Enter a number." });
    return 0;
  }
  if (parsed < 0) {
    ctx.adjustments.push({ path, code: "clamped-to-min", from: parsed, to: 0 });
    return 0;
  }
  if (parsed > max) {
    ctx.adjustments.push({ path, code: "clamped-to-max", from: parsed, to: max });
    return max;
  }
  return parsed;
}

function readWholeNumber(value: unknown, path: string, max: number, ctx: Ctx): number {
  const n = readNumber(value, path, max, ctx);
  const whole = Math.round(n);
  if (whole !== n) ctx.adjustments.push({ path, code: "rounded", from: n, to: whole });
  return whole;
}

/**
 * number | numeric string -> finite number. Blank/null/undefined -> 0.
 * Anything else -> undefined (an error).
 */
export function parseLooseNumber(value: unknown): number | undefined {
  if (value === undefined || value === null) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value !== "string") return undefined;
  const cleaned = value.trim().replace(/^\$/, "").replace(/%$/, "").replace(/,/g, "").trim();
  if (cleaned === "") return 0;
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
