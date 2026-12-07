import { FIXED_COST_KEYS, LIMITS } from "./validate";

/**
 * Turns the calculator's HTML form fields into the raw shape that
 * `validateCalculatorInput` accepts. Field names:
 *   serviceCount, services.<i>.name|price|monthlyVolume|consumableCost,
 *   compensation.model|hourlyRate|hoursPerMonth|percent,
 *   fixedCosts.<key>, paymentProcessingPercent
 * Validation (types, limits, clamping) stays in validate.ts.
 */
export function calculatorFormToRaw(form: FormData): Record<string, unknown> {
  const text = (name: string): string | undefined => {
    const value = form.get(name);
    return typeof value === "string" ? value : undefined;
  };

  const requested = Number.parseInt(text("serviceCount") ?? "1", 10);
  const count = Number.isFinite(requested) ? Math.min(Math.max(requested, 1), LIMITS.maxServices) : 1;

  const services = Array.from({ length: count }, (_, i) => ({
    id: `service-${i + 1}`,
    name: text(`services.${i}.name`) ?? "",
    price: text(`services.${i}.price`),
    monthlyVolume: text(`services.${i}.monthlyVolume`),
    consumableCost: text(`services.${i}.consumableCost`),
  }));

  const model = text("compensation.model") ?? "none";
  const providerCompensation =
    model === "hourly"
      ? { model, hourlyRate: text("compensation.hourlyRate"), hoursPerMonth: text("compensation.hoursPerMonth") }
      : model === "percent"
        ? { model, percentOfServiceRevenue: text("compensation.percent") }
        : { model };

  const fixedCosts = Object.fromEntries(FIXED_COST_KEYS.map((key) => [key, text(`fixedCosts.${key}`)]));

  return { services, providerCompensation, fixedCosts, paymentProcessingPercent: text("paymentProcessingPercent") };
}
