import { describe, expect, it } from "vitest";
import { dollarsToCents, mulDivCeil, mulDivRound, percentToBasisPoints } from "./money";
import { EMPTY_FORM_VALUES, EXAMPLE_SCENARIO } from "./scenarios";
import { LIMITS, parseLooseNumber, validateCalculatorInput } from "./validate";

function ok(raw: unknown) {
  const r = validateCalculatorInput(raw);
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  return r;
}

function fail(raw: unknown) {
  const r = validateCalculatorInput(raw);
  if (r.ok) throw new Error("expected validation to fail");
  return r.errors;
}

describe("validateCalculatorInput", () => {
  it("accepts the empty form", () => {
    const r = ok(EMPTY_FORM_VALUES);
    expect(r.adjustments).toEqual([]);
    expect(r.input.services).toHaveLength(1);
    expect(r.input.services[0]?.name).toBe("Service 1");
  });

  it("accepts the example scenario without adjustments", () => {
    expect(ok(EXAMPLE_SCENARIO.values).adjustments).toEqual([]);
  });

  it("records approval of the example scenario", () => {
    expect(EXAMPLE_SCENARIO.approved).toBe(true);
    expect(EXAMPLE_SCENARIO.status).toContain("Approved by the user");
  });

  it("treats a missing object body as defaults", () => {
    const r = ok({});
    expect(r.input.services).toEqual([]);
    expect(r.input.providerCompensation).toEqual({ model: "none" });
    expect(r.input.fixedCostsCents.rent).toBe(0);
    expect(r.input.paymentProcessingBasisPoints).toBe(0);
  });

  it.each([null, undefined, 42, "text", []])("rejects a non-object root: %s", (raw) => {
    expect(fail(raw)[0]?.code).toBe("invalid-type");
  });

  it("accepts numeric strings from form fields", () => {
    const r = ok({
      services: [{ id: "a", name: "A", price: "$1,250.50", monthlyVolume: "4", consumableCost: " 10 " }],
      paymentProcessingPercent: "2.9%",
      fixedCosts: { rent: "" },
    });
    expect(r.input.services[0]).toMatchObject({ priceCents: 125_050, monthlyVolume: 4, consumableCostCents: 1_000 });
    expect(r.input.paymentProcessingBasisPoints).toBe(290);
    expect(r.input.fixedCostsCents.rent).toBe(0);
  });

  it.each(["abc", "1e5", "12abc", NaN, Infinity, -Infinity, true, {}, []])(
    "rejects a non-number value: %s",
    (bad) => {
      const errors = fail({ fixedCosts: { rent: bad } });
      expect(errors).toEqual([expect.objectContaining({ path: "fixedCosts.rent", code: "invalid-number" })]);
    },
  );

  it("clamps negatives to zero and reports it", () => {
    const r = ok({ fixedCosts: { rent: -500 } });
    expect(r.input.fixedCostsCents.rent).toBe(0);
    expect(r.adjustments).toEqual([{ path: "fixedCosts.rent", code: "clamped-to-min", from: -500, to: 0 }]);
  });

  it("clamps values above limits and reports it", () => {
    const r = ok({
      services: [{ id: "a", name: "A", price: 10_000_000, monthlyVolume: 99_999, consumableCost: 0 }],
      providerCompensation: { model: "percent", percentOfServiceRevenue: 150 },
      paymentProcessingPercent: 101,
    });
    expect(r.input.services[0]?.priceCents).toBe(LIMITS.maxPriceDollars * 100);
    expect(r.input.services[0]?.monthlyVolume).toBe(LIMITS.maxMonthlyVolume);
    expect(r.input.providerCompensation).toEqual({ model: "percent", basisPoints: 10_000 });
    expect(r.input.paymentProcessingBasisPoints).toBe(10_000);
    expect(r.adjustments.map((a) => a.code)).toEqual([
      "clamped-to-max",
      "clamped-to-max",
      "clamped-to-max",
      "clamped-to-max",
    ]);
  });

  it("rounds volumes and hours to whole numbers and reports it", () => {
    const r = ok({
      services: [{ id: "a", name: "A", price: 1, monthlyVolume: 2.6, consumableCost: 0 }],
      providerCompensation: { model: "hourly", hourlyRate: 40, hoursPerMonth: 10.4 },
    });
    expect(r.input.services[0]?.monthlyVolume).toBe(3);
    expect(r.input.providerCompensation).toEqual({ model: "hourly", hourlyRateCents: 4_000, hoursPerMonth: 10 });
    expect(r.adjustments.filter((a) => a.code === "rounded")).toHaveLength(2);
  });

  it("rejects an unknown compensation model", () => {
    expect(fail({ providerCompensation: { model: "salary" } })[0]).toMatchObject({
      path: "providerCompensation.model",
      code: "unknown-compensation-model",
    });
  });

  it("rejects too many services", () => {
    const services = Array.from({ length: LIMITS.maxServices + 1 }, () => ({}));
    expect(fail({ services })[0]?.code).toBe("too-many-services");
  });

  it("rejects non-list services and non-object rows", () => {
    expect(fail({ services: "botox" })[0]?.path).toBe("services");
    expect(fail({ services: [null] })[0]?.path).toBe("services.0");
  });

  it("fills missing and duplicate ids, trims and caps names", () => {
    const r = ok({
      services: [
        { id: "x", name: "  Long ".padEnd(200, "a") },
        { id: "x", name: "" },
        { name: "No id" },
      ],
    });
    expect(r.input.services.map((s) => s.id)).toEqual(["x", "service-2", "service-3"]);
    expect(r.input.services[0]?.name.length).toBe(LIMITS.maxServiceNameLength);
    expect(r.input.services[1]?.name).toBe("Service 2");
  });

  it("collects every error, not just the first", () => {
    const errors = fail({
      services: [{ price: "x", monthlyVolume: "y" }],
      fixedCosts: { rent: "z" },
    });
    expect(errors.map((e) => e.path)).toEqual(["services.0.price", "services.0.monthlyVolume", "fixedCosts.rent"]);
  });
});

describe("parseLooseNumber", () => {
  it.each([
    [undefined, 0],
    [null, 0],
    ["", 0],
    ["  ", 0],
    ["12", 12],
    ["-3.5", -3.5],
    [".5", 0.5],
    ["1,000", 1000],
    ["$20", 20],
    ["15%", 15],
  ] as const)("%s -> %s", (input, expected) => {
    expect(parseLooseNumber(input)).toBe(expected);
  });
});

describe("money helpers", () => {
  it("converts dollars to cents without float drift", () => {
    expect(dollarsToCents(1.005)).toBe(101);
    expect(dollarsToCents(0.1 + 0.2)).toBe(30);
    expect(dollarsToCents(19.99)).toBe(1_999);
    expect(dollarsToCents(-2.5)).toBe(-250);
  });

  it("converts percent to basis points", () => {
    expect(percentToBasisPoints(2.9)).toBe(290);
    expect(percentToBasisPoints(2.675)).toBe(268);
  });

  it("rounds half up and ceils exactly", () => {
    expect(mulDivRound(1, 1, 2)).toBe(1);
    expect(mulDivRound(1, 1, 3)).toBe(0);
    expect(mulDivCeil(1, 1, 3)).toBe(1);
    expect(mulDivCeil(6, 1, 3)).toBe(2);
  });

  it("rejects bad arguments", () => {
    expect(() => mulDivRound(1, 1, 0)).toThrow(RangeError);
    expect(() => mulDivRound(-1, 1, 1)).toThrow(RangeError);
    expect(() => mulDivCeil(1.5, 1, 1)).toThrow(RangeError);
  });
});
