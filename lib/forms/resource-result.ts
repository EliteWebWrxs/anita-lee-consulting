import { DIMENSIONS, DIMENSION_LABELS, STAGE_LABELS, type Dimension } from "@/lib/tools/readiness-quiz";
import { isQuizStage, type QuizStage } from "@/lib/mailchimp/tags";

/** Only the displayed summary is shared, never raw quiz answers or service names. */
export type ResourceResult =
  | { kind: "quiz"; stage: QuizStage; focusArea: Dimension; overallPercent: number }
  | { kind: "calculator"; revenueCents: number; costsCents: number };

export function parseResourceResult(value: FormDataEntryValue | null, location: string): ResourceResult | null {
  if (typeof value !== "string" || value.length > 1000) return null;
  try {
    const data = JSON.parse(value);
    if (!data || typeof data !== "object") return null;
    if (location === "quiz_result" && data.kind === "quiz" && isQuizStage(data.stage) &&
      DIMENSIONS.includes(data.focusArea) && Number.isInteger(data.overallPercent) && data.overallPercent >= 0 && data.overallPercent <= 100) {
      return { kind: "quiz", stage: data.stage, focusArea: data.focusArea, overallPercent: data.overallPercent };
    }
    const cents = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0 && n <= 1e15;
    if (location === "calculator_result" && data.kind === "calculator" && cents(data.revenueCents) && cents(data.costsCents)) {
      return { kind: "calculator", revenueCents: data.revenueCents, costsCents: data.costsCents };
    }
  } catch { /* Invalid submissions are rejected by the signup handler. */ }
  return null;
}

export function resourceResultLines(result: ResourceResult): string[] {
  if (result.kind === "quiz") return [
    `Stage: ${STAGE_LABELS[result.stage]}`,
    `Overall score: ${result.overallPercent}%`,
    `Suggested focus: ${DIMENSION_LABELS[result.focusArea]}`,
  ];
  const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
  return [
    `Estimated monthly revenue: ${money(result.revenueCents)}`,
    `Estimated monthly costs: ${money(result.costsCents)}`,
    `Estimated monthly profit: ${money(result.revenueCents - result.costsCents)}`,
    "Estimates supplied by the visitor; not verified financial information.",
  ];
}
