import { describe, expect, it } from "vitest";
import { breakEven, calculateMedspaProfit, CALCULATOR_DISCLAIMER, resultBand } from "./calculate";
import { EMPTY_FORM_VALUES, EXAMPLE_SCENARIO } from "./scenarios";
import type { CalculatorFormValues, CalculatorInput } from "./types";
import { validateCalculatorInput } from "./validate";

function run(values: unknown) {
  const v = validateCalculatorInput(values);
  if (!v.ok) throw new Error(`Validation failed: ${JSON.stringify(v.errors)}`);
  return calculateMedspaProfit(v.input);
}

function form(overrides: Partial<CalculatorFormValues>): CalculatorFormValues {
  return { ...EMPTY_FORM_VALUES, ...overrides };
}

const zeroFixed = EMPTY_FORM_VALUES.fixedCosts;

describe("calculateMedspaProfit", () => {
  it("returns all zeros for the empty form, labelled as an estimate", () => {
    const r = run(EMPTY_FORM_VALUES);
    expect(r.isEstimate).toBe(true);
    expect(r.disclaimer).toBe(CALCULATOR_DISCLAIMER);
    expect(r.disclaimer).toContain("It is not financial, tax, accounting or legal advice");
    expect(r.disclaimer).not.toContain("[NEEDED");
    expect(r.calculatorId).toBe("medspa-profit-calculator");
    expect(r.monthlyRevenueCents).toBe(0);
    expect(r.estimatedMonthlyProfitCents).toBe(0);
    expect(r.grossMarginPercent).toBeNull();
    expect(r.profitMarginPercent).toBeNull();
    expect(r.breakEven).toEqual({ kind: "no-volume" });
    expect(r.resultBand).toBe("no-revenue");
  });

  it("computes every line for a worked example (percent pay)", () => {
    const r = run(EXAMPLE_SCENARIO.values);
    expect(r.monthlyRevenueCents).toBe(4_750_000);
    expect(r.cogsCents).toBe(1_425_000);
    expect(r.grossProfitCents).toBe(3_325_000);
    expect(r.grossMarginPercent).toBe(70);
    expect(r.providerCostCents).toBe(1_425_000);
    expect(r.paymentProcessingCents).toBe(142_500);
    expect(r.contributionMarginCents).toBe(1_757_500);
    expect(r.fixedCostsCents).toBe(680_000);
    expect(r.estimatedMonthlyProfitCents).toBe(1_077_500);
    expect(r.profitMarginPercent).toBe(22.7);
    expect(r.resultBand).toBe("20-plus");
    // ceil(680000 * 125 / (4750000 - 2992500)) = ceil(48.36) = 49
    expect(r.breakEven).toEqual({
      kind: "computed",
      servicesPerMonth: 49,
      revenueCents: 1_862_000,
      currentServicesPerMonth: 125,
    });
  });

  it("reports per-service revenue, consumables and gross margin", () => {
    const r = run(EXAMPLE_SCENARIO.values);
    expect(r.services[0]).toEqual({
      id: "example-neurotoxin",
      name: "Neurotoxin treatment",
      revenueCents: 2_400_000,
      consumablesCents: 720_000,
      grossProfitCents: 1_680_000,
      grossMarginPercent: 70,
    });
  });

  it("treats hourly pay as a fixed cost in break-even", () => {
    const r = run(
      form({
        services: [{ id: "a", name: "A", price: 100, monthlyVolume: 10, consumableCost: 20 }],
        providerCompensation: { model: "hourly", hourlyRate: 50, hoursPerMonth: 10 },
        fixedCosts: { ...zeroFixed, rent: 300 },
      }),
    );
    expect(r.providerCostCents).toBe(50_000);
    expect(r.contributionMarginCents).toBe(80_000 - 50_000);
    expect(r.estimatedMonthlyProfitCents).toBe(0);
    expect(r.resultBand).toBe("0-10");
    // costs to cover = 300 + 500 = 800; unit contribution = 80 -> 10 services
    expect(r.breakEven).toMatchObject({ kind: "computed", servicesPerMonth: 10, revenueCents: 100_000 });
  });

  it("uses no provider cost for the owner-provider model", () => {
    const r = run(
      form({ services: [{ id: "a", name: "A", price: 100, monthlyVolume: 1, consumableCost: 0 }] }),
    );
    expect(r.providerCostCents).toBe(0);
    expect(r.estimatedMonthlyProfitCents).toBe(10_000);
    expect(r.breakEven).toMatchObject({ kind: "computed", servicesPerMonth: 0, revenueCents: 0 });
  });

  it("includes the optional loan payment in fixed costs", () => {
    const r = run(form({ fixedCosts: { ...zeroFixed, loanPayment: 250.5 } }));
    expect(r.fixedCostBreakdownCents.loanPayment).toBe(25_050);
    expect(r.fixedCostsCents).toBe(25_050);
    expect(r.estimatedMonthlyProfitCents).toBe(-25_050);
    expect(r.resultBand).toBe("loss");
  });

  it("reports a loss with no revenue as the loss band", () => {
    const r = run(form({ fixedCosts: { ...zeroFixed, rent: 1000 } }));
    expect(r.resultBand).toBe("loss");
    expect(r.profitMarginPercent).toBeNull();
    expect(r.breakEven).toEqual({ kind: "no-volume" });
  });

  it("marks break-even unreachable when each service loses money", () => {
    const r = run(
      form({
        services: [{ id: "a", name: "A", price: 100, monthlyVolume: 10, consumableCost: 80 }],
        providerCompensation: { model: "percent", percentOfServiceRevenue: 25 },
        fixedCosts: { ...zeroFixed, rent: 100 },
      }),
    );
    expect(r.contributionMarginCents).toBeLessThan(0);
    expect(r.breakEven).toEqual({ kind: "not-reachable", reason: "non-positive-unit-contribution" });
  });

  it("marks break-even unreachable when unit contribution is exactly zero", () => {
    const r = run(
      form({
        services: [{ id: "a", name: "A", price: 100, monthlyVolume: 10, consumableCost: 100 }],
        fixedCosts: { ...zeroFixed, rent: 1 },
      }),
    );
    expect(r.contributionMarginCents).toBe(0);
    expect(r.breakEven.kind).toBe("not-reachable");
  });

  it("rounds percent-based costs to the nearest cent", () => {
    // 3 x $33.33 = $99.99; 2.9% = 289.971 cents -> 290
    const r = run(
      form({
        services: [{ id: "a", name: "A", price: 33.33, monthlyVolume: 3, consumableCost: 0 }],
        paymentProcessingPercent: 2.9,
      }),
    );
    expect(r.monthlyRevenueCents).toBe(9_999);
    expect(r.paymentProcessingCents).toBe(290);
  });

  it("keeps money exact where float math would drift", () => {
    // 0.1 + 0.2 in dollars
    const r = run(
      form({
        services: [
          { id: "a", name: "A", price: 0.1, monthlyVolume: 1, consumableCost: 0 },
          { id: "b", name: "B", price: 0.2, monthlyVolume: 1, consumableCost: 0 },
        ],
      }),
    );
    expect(r.monthlyRevenueCents).toBe(30);
  });

  it("stays exact at the input limits", () => {
    const services = Array.from({ length: 30 }, (_, i) => ({
      id: `s${i}`,
      name: "Max",
      price: 50_000,
      monthlyVolume: 5_000,
      consumableCost: 0,
    }));
    const r = run(form({ services, paymentProcessingPercent: 99.99 }));
    expect(r.monthlyRevenueCents).toBe(750_000_000_000);
    expect(Number.isSafeInteger(r.paymentProcessingCents)).toBe(true);
    expect(r.paymentProcessingCents).toBe(749_925_000_000);
  });

  it("never sends typed numbers in the band", () => {
    const r = run(EXAMPLE_SCENARIO.values);
    expect(["no-revenue", "loss", "0-10", "10-20", "20-plus"]).toContain(r.resultBand);
  });
});

describe("resultBand", () => {
  it.each([
    [-1, 1000, "loss"],
    [-1, 0, "loss"],
    [0, 0, "no-revenue"],
    [0, 1000, "0-10"],
    [99, 1000, "0-10"],
    [100, 1000, "10-20"], // exactly 10% goes up
    [199, 1000, "10-20"],
    [200, 1000, "20-plus"], // exactly 20% goes up
    [1000, 1000, "20-plus"],
  ] as const)("profit %i on revenue %i -> %s", (profit, revenue, band) => {
    expect(resultBand(profit, revenue)).toBe(band);
  });

  it("is exact where float division would not be", () => {
    // 0.1 * 3 style edge: 10% of 30 cents is 3 cents exactly
    expect(resultBand(3, 30)).toBe("10-20");
    expect(resultBand(2, 30)).toBe("0-10");
  });
});

describe("breakEven", () => {
  const base = { monthlyRevenueCents: 10_000, totalVolume: 10, variableCostsCents: 4_000 };

  it("rounds services up", () => {
    // unit contribution 600 cents; 1001 / 600 = 1.67 -> 2
    expect(breakEven({ ...base, costsToCoverCents: 1_001 })).toMatchObject({ servicesPerMonth: 2 });
  });

  it("is exact on a whole number", () => {
    expect(breakEven({ ...base, costsToCoverCents: 1_200 })).toMatchObject({
      servicesPerMonth: 2,
      revenueCents: 2_000,
    });
  });

  it("handles zero volume without dividing by zero", () => {
    expect(breakEven({ ...base, totalVolume: 0, costsToCoverCents: 1 })).toEqual({ kind: "no-volume" });
  });

  it("returns 0 when there is nothing to cover", () => {
    expect(breakEven({ ...base, variableCostsCents: 20_000, costsToCoverCents: 0 })).toMatchObject({
      kind: "computed",
      servicesPerMonth: 0,
    });
  });
});

describe("calculator inputs are never shared across calls", () => {
  it("does not mutate the validated input", () => {
    const v = validateCalculatorInput(EXAMPLE_SCENARIO.values);
    if (!v.ok) throw new Error("expected ok");
    const snapshot: CalculatorInput = structuredClone(v.input);
    const r = calculateMedspaProfit(v.input);
    r.fixedCostBreakdownCents.rent = 1;
    expect(v.input).toEqual(snapshot);
  });
});
