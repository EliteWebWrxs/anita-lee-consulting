/**
 * MedSpa Profit Calculator types.
 *
 * Two shapes:
 * - `CalculatorFormValues`: what the owner types, in dollars and percent.
 *   This is the shape the form holds and the validator accepts.
 * - `CalculatorInput`: the validated, clamped version in whole cents and
 *   basis points. Only this shape reaches the calculation.
 */

export const CALCULATOR_ID = "medspa-profit-calculator";

export type ServiceFormValues = {
  /** Stable key for the form row. */
  id: string;
  name: string;
  /** Price charged to the client per service, in dollars. */
  price: number;
  /** Number of times the service is sold per month. */
  monthlyVolume: number;
  /** Product and consumable cost per service (e.g. units, syringes), dollars. */
  consumableCost: number;
};

export type ProviderCompensationFormValues =
  /** Owner performs the services and takes profit instead of a wage. */
  | { model: "none" }
  /** Providers paid by the hour, regardless of how many services they do. */
  | { model: "hourly"; hourlyRate: number; hoursPerMonth: number }
  /** Providers paid a percent of the service revenue they generate. */
  | { model: "percent"; percentOfServiceRevenue: number };

export type FixedCostsFormValues = {
  rent: number;
  medicalDirectorFee: number;
  insurance: number;
  software: number;
  marketing: number;
  other: number;
  /** Optional monthly loan or financing payment. 0 when there is none. */
  loanPayment: number;
};

export type CalculatorFormValues = {
  services: ServiceFormValues[];
  providerCompensation: ProviderCompensationFormValues;
  fixedCosts: FixedCostsFormValues;
  /** Card processing as a percent of revenue, e.g. 2.9. */
  paymentProcessingPercent: number;
};

export type FixedCostKey = keyof FixedCostsFormValues;

export type ServiceInput = {
  id: string;
  name: string;
  priceCents: number;
  monthlyVolume: number;
  consumableCostCents: number;
};

export type ProviderCompensationInput =
  | { model: "none" }
  | { model: "hourly"; hourlyRateCents: number; hoursPerMonth: number }
  | { model: "percent"; basisPoints: number };

export type CalculatorInput = {
  services: ServiceInput[];
  providerCompensation: ProviderCompensationInput;
  fixedCostsCents: Record<FixedCostKey, number>;
  paymentProcessingBasisPoints: number;
};

export type ServiceResult = {
  id: string;
  name: string;
  revenueCents: number;
  consumablesCents: number;
  grossProfitCents: number;
  /** One decimal place, null when the service has no revenue. */
  grossMarginPercent: number | null;
};

export type BreakEven =
  /** Services per month (at the current service mix) to cover all costs. */
  | {
      kind: "computed";
      servicesPerMonth: number;
      revenueCents: number;
      currentServicesPerMonth: number;
    }
  /** No volume entered, so there is no service mix to project from. */
  | { kind: "no-volume" }
  /**
   * Each service, on average, costs at least as much as it brings in
   * (consumables + percent pay + processing >= price). More volume
   * cannot cover fixed costs.
   */
  | { kind: "not-reachable"; reason: "non-positive-unit-contribution" };

/** Banded result for analytics. Never send the typed numbers. */
export type ResultBand = "no-revenue" | "loss" | "0-10" | "10-20" | "20-plus";

export type CalculatorResult = {
  calculatorId: typeof CALCULATOR_ID;
  /** Always true. Every number here is an estimate from user-typed values. */
  isEstimate: true;
  disclaimer: string;
  currency: "USD";
  services: ServiceResult[];
  monthlyRevenueCents: number;
  /** Cost of goods sold: products and consumables. */
  cogsCents: number;
  grossProfitCents: number;
  grossMarginPercent: number | null;
  providerCostCents: number;
  paymentProcessingCents: number;
  /** Gross profit minus provider cost and payment processing. */
  contributionMarginCents: number;
  fixedCostsCents: number;
  fixedCostBreakdownCents: Record<FixedCostKey, number>;
  /** Negative for a loss. */
  estimatedMonthlyProfitCents: number;
  profitMarginPercent: number | null;
  breakEven: BreakEven;
  resultBand: ResultBand;
};
