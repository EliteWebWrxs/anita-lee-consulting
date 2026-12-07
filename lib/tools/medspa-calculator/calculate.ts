import { applyBasisPoints, mulDivCeil, mulDivRound, percentOf } from "./money";
import { FIXED_COST_KEYS } from "./validate";
import {
  CALCULATOR_ID,
  type BreakEven,
  type CalculatorInput,
  type CalculatorResult,
  type ResultBand,
  type ServiceResult,
} from "./types";

/**
 * Shown with every result. The bracketed marker stays until Anita and her
 * attorney approve the wording, so an unreviewed version cannot ship quietly.
 */
export const CALCULATOR_DISCLAIMER =
  "[NEEDED: Anita/attorney review] This is an estimate based only on the numbers you entered. " +
  "It is not financial, tax, accounting or legal advice, and it is not a prediction of what " +
  "your business will earn. Actual results depend on many factors not included here. " +
  "Talk to a qualified accountant before making financial decisions.";

/**
 * Profit-margin band edges, in percent. A margin exactly on an edge goes to
 * the higher band (10% is "10-20"). [NEEDED: Anita to approve band edges.]
 */
export const BAND_EDGES_PERCENT = { low: 10, high: 20 } as const;

/** Runs the estimate. Takes validated input only (see validateCalculatorInput). */
export function calculateMedspaProfit(input: CalculatorInput): CalculatorResult {
  const services: ServiceResult[] = input.services.map((s) => {
    const revenueCents = s.priceCents * s.monthlyVolume;
    const consumablesCents = s.consumableCostCents * s.monthlyVolume;
    const grossProfitCents = revenueCents - consumablesCents;
    return {
      id: s.id,
      name: s.name,
      revenueCents,
      consumablesCents,
      grossProfitCents,
      grossMarginPercent: percentOf(grossProfitCents, revenueCents),
    };
  });

  const monthlyRevenueCents = sum(services.map((s) => s.revenueCents));
  const cogsCents = sum(services.map((s) => s.consumablesCents));
  const grossProfitCents = monthlyRevenueCents - cogsCents;
  const totalVolume = sum(input.services.map((s) => s.monthlyVolume));

  const comp = input.providerCompensation;
  const variableProviderCents =
    comp.model === "percent" ? applyBasisPoints(monthlyRevenueCents, comp.basisPoints) : 0;
  const hourlyProviderCents = comp.model === "hourly" ? comp.hourlyRateCents * comp.hoursPerMonth : 0;
  const providerCostCents = variableProviderCents + hourlyProviderCents;

  const paymentProcessingCents = applyBasisPoints(monthlyRevenueCents, input.paymentProcessingBasisPoints);
  const contributionMarginCents = grossProfitCents - providerCostCents - paymentProcessingCents;

  const fixedCostBreakdownCents = { ...input.fixedCostsCents };
  const fixedCostsCents = sum(FIXED_COST_KEYS.map((k) => fixedCostBreakdownCents[k]));
  const estimatedMonthlyProfitCents = contributionMarginCents - fixedCostsCents;

  return {
    calculatorId: CALCULATOR_ID,
    isEstimate: true,
    disclaimer: CALCULATOR_DISCLAIMER,
    currency: "USD",
    services,
    monthlyRevenueCents,
    cogsCents,
    grossProfitCents,
    grossMarginPercent: percentOf(grossProfitCents, monthlyRevenueCents),
    providerCostCents,
    paymentProcessingCents,
    contributionMarginCents,
    fixedCostsCents,
    fixedCostBreakdownCents,
    estimatedMonthlyProfitCents,
    profitMarginPercent: percentOf(estimatedMonthlyProfitCents, monthlyRevenueCents),
    breakEven: breakEven({
      monthlyRevenueCents,
      totalVolume,
      variableCostsCents: cogsCents + variableProviderCents + paymentProcessingCents,
      // Hourly pay is treated as fixed: scheduled hours do not shrink when
      // fewer services are booked.
      costsToCoverCents: fixedCostsCents + hourlyProviderCents,
    }),
    resultBand: resultBand(estimatedMonthlyProfitCents, monthlyRevenueCents),
  };
}

/**
 * Services per month needed to cover fixed costs, assuming the current mix.
 *
 *   unit contribution = (revenue - variable costs) / total volume
 *   break-even services = ceil(costs to cover / unit contribution)
 *                       = ceil(costs to cover * total volume / (revenue - variable costs))
 */
export function breakEven(args: {
  monthlyRevenueCents: number;
  totalVolume: number;
  variableCostsCents: number;
  costsToCoverCents: number;
}): BreakEven {
  const { monthlyRevenueCents, totalVolume, variableCostsCents, costsToCoverCents } = args;
  if (totalVolume === 0) return { kind: "no-volume" };
  if (costsToCoverCents === 0) {
    return { kind: "computed", servicesPerMonth: 0, revenueCents: 0, currentServicesPerMonth: totalVolume };
  }
  const variableContribution = monthlyRevenueCents - variableCostsCents;
  if (variableContribution <= 0) {
    return { kind: "not-reachable", reason: "non-positive-unit-contribution" };
  }
  const servicesPerMonth = mulDivCeil(costsToCoverCents, totalVolume, variableContribution);
  return {
    kind: "computed",
    servicesPerMonth,
    revenueCents: mulDivRound(servicesPerMonth, monthlyRevenueCents, totalVolume),
    currentServicesPerMonth: totalVolume,
  };
}

/**
 * Analytics band from exact integer comparison (no float edge errors).
 * margin = profit / revenue.
 */
export function resultBand(profitCents: number, revenueCents: number): ResultBand {
  if (profitCents < 0) return "loss";
  if (revenueCents === 0) return "no-revenue";
  if (profitCents * 100 < BAND_EDGES_PERCENT.low * revenueCents) return "0-10";
  if (profitCents * 100 < BAND_EDGES_PERCENT.high * revenueCents) return "10-20";
  return "20-plus";
}

function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}
