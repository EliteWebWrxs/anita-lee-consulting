"use server";

import { calculateMedspaProfit, validateCalculatorInput } from "@/lib/tools/medspa-calculator";
import type { Adjustment, CalculatorResult, ValidationError } from "@/lib/tools/medspa-calculator";
import { calculatorFormToRaw } from "@/lib/tools/medspa-calculator/form-data";

export type CalculatorState =
  | { status: "idle" }
  | { status: "invalid"; errors: ValidationError[] }
  | { status: "done"; result: CalculatorResult; adjustments: Adjustment[] };

/** Validates and runs the estimate on the server. Nothing is stored or sent anywhere. */
export async function runCalculator(_prev: CalculatorState, form: FormData): Promise<CalculatorState> {
  const validation = validateCalculatorInput(calculatorFormToRaw(form));
  if (!validation.ok) return { status: "invalid", errors: validation.errors };
  return { status: "done", result: calculateMedspaProfit(validation.input), adjustments: validation.adjustments };
}
