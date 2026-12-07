import {
  DIMENSION_LABELS,
  LEVEL_THRESHOLDS_PERCENT,
  QUESTIONS,
  QUIZ_DISCLAIMER,
  STAGE_THRESHOLDS_PERCENT,
} from "./questions";
import {
  DIMENSIONS,
  QUIZ_ID,
  type Dimension,
  type DimensionLevel,
  type DimensionResult,
  type QuizError,
  type QuizOption,
  type QuizOutcome,
  type QuizQuestion,
  type Stage,
  type StageTag,
} from "./types";

type Validated = { ok: true; chosen: QuizOption[] } | { ok: false; errors: QuizError[] };

/**
 * Checks that `raw` is { questionId: optionId } with exactly one valid
 * answer for every question and nothing else. Returns every problem found.
 */
export function validateAnswers(raw: unknown, questions: QuizQuestion[] = QUESTIONS): Validated {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, errors: [{ questionId: null, code: "invalid-type" }] };
  }
  const answers = raw as Record<string, unknown>;
  const errors: QuizError[] = [];
  const known = new Set(questions.map((q) => q.id));

  for (const key of Object.keys(answers)) {
    if (!known.has(key)) errors.push({ questionId: key, code: "unknown-question" });
  }

  const chosen: QuizOption[] = [];
  for (const q of questions) {
    const answer = answers[q.id];
    if (answer === undefined || answer === null || answer === "") {
      errors.push({ questionId: q.id, code: "missing-answer" });
      continue;
    }
    const option = typeof answer === "string" ? q.options.find((o) => o.id === answer) : undefined;
    if (!option) {
      errors.push({ questionId: q.id, code: "unknown-option" });
      continue;
    }
    chosen.push(option);
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, chosen };
}

/** Highest points available per dimension across the question set. */
export function maxPointsByDimension(questions: QuizQuestion[] = QUESTIONS): Record<Dimension, number> {
  const max = zeroByDimension();
  for (const q of questions) {
    for (const d of DIMENSIONS) {
      max[d] += Math.max(0, ...q.options.map((o) => o.points[d] ?? 0));
    }
  }
  return max;
}

/** Validates and scores. The only entry point the UI and API need. */
export function scoreQuiz(raw: unknown, questions: QuizQuestion[] = QUESTIONS): QuizOutcome {
  const validated = validateAnswers(raw, questions);
  if (!validated.ok) return validated;

  const points = zeroByDimension();
  for (const option of validated.chosen) {
    for (const d of DIMENSIONS) points[d] += option.points[d] ?? 0;
  }
  const max = maxPointsByDimension(questions);

  const dimensions: DimensionResult[] = DIMENSIONS.map((d) => ({
    dimension: d,
    label: DIMENSION_LABELS[d],
    points: points[d],
    maxPoints: max[d],
    percent: displayPercent(points[d], max[d]),
    level: levelFor(points[d], max[d]),
  }));

  const totalPoints = sum(DIMENSIONS.map((d) => points[d]));
  const maxPoints = sum(DIMENSIONS.map((d) => max[d]));
  const stage = stageFor(totalPoints, maxPoints, validated.chosen);

  return {
    ok: true,
    result: {
      quizId: QUIZ_ID,
      stage,
      tag: stageTag(stage),
      totalPoints,
      maxPoints,
      overallPercent: displayPercent(totalPoints, maxPoints),
      dimensions,
      strongest: strongest(dimensions),
      focusArea: focusArea(dimensions),
      disclaimer: QUIZ_DISCLAIMER,
    },
  };
}

/**
 * Stage rules, in order:
 * 1. A status answer with stageRule "owner" -> scaling (regardless of score).
 * 2. Otherwise by overall score: >= 70% launching, >= 40% planning,
 *    else exploring. Lower bounds inclusive, compared exactly in integers.
 * 3. A status answer with stageRule "cap-at-planning" lowers launching to
 *    planning.
 */
export function stageFor(totalPoints: number, maxPoints: number, chosen: QuizOption[]): Stage {
  const rules = new Set(chosen.map((o) => o.stageRule));
  if (rules.has("owner")) return "scaling";
  let stage: Stage = "exploring";
  if (atLeastPercent(totalPoints, maxPoints, STAGE_THRESHOLDS_PERCENT.launching)) stage = "launching";
  else if (atLeastPercent(totalPoints, maxPoints, STAGE_THRESHOLDS_PERCENT.planning)) stage = "planning";
  if (stage === "launching" && rules.has("cap-at-planning")) stage = "planning";
  return stage;
}

export function stageTag(stage: Stage): StageTag {
  return `stage_${stage}`;
}

/** Highest share of its maximum. Ties go to the earlier dimension in DIMENSIONS. Null if all equal. */
function strongest(results: DimensionResult[]): Dimension | null {
  const pick = pickBy(results, (a, b) => compareShare(a, b) > 0);
  return results.every((r) => compareShare(r, pick) === 0) ? null : pick.dimension;
}

/** Lowest share of its maximum. Ties go to the earlier dimension in DIMENSIONS. */
function focusArea(results: DimensionResult[]): Dimension {
  return pickBy(results, (a, b) => compareShare(a, b) < 0).dimension;
}

/** First element, replaced only when a later one strictly beats it. */
function pickBy(results: DimensionResult[], beats: (a: DimensionResult, b: DimensionResult) => boolean) {
  const [first, ...rest] = results;
  if (!first) throw new Error("No dimensions to compare");
  return rest.reduce((best, r) => (beats(r, best) ? r : best), first);
}

/** Exact comparison of points/maxPoints without floats. Max 0 counts as 0%. */
function compareShare(a: DimensionResult, b: DimensionResult): number {
  const left = a.maxPoints === 0 ? 0 : a.points * (b.maxPoints || 1);
  const right = b.maxPoints === 0 ? 0 : b.points * (a.maxPoints || 1);
  return left - right;
}

function levelFor(points: number, max: number): DimensionLevel {
  if (atLeastPercent(points, max, LEVEL_THRESHOLDS_PERCENT.strong)) return "strong";
  if (atLeastPercent(points, max, LEVEL_THRESHOLDS_PERCENT.building)) return "building";
  return "early";
}

function atLeastPercent(points: number, max: number, percent: number): boolean {
  return max > 0 && points * 100 >= percent * max;
}

function displayPercent(points: number, max: number): number {
  return max === 0 ? 0 : Math.round((points / max) * 100);
}

function zeroByDimension(): Record<Dimension, number> {
  return { clinical: 0, financial: 0, business: 0, support: 0, market: 0 };
}

function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}
