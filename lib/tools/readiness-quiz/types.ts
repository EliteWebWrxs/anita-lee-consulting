export const QUIZ_ID = "ready-quiz";

/** Fixed order. Also the tie-break order for strongest and focus area. */
export const DIMENSIONS = ["clinical", "financial", "business", "support", "market"] as const;
export type Dimension = (typeof DIMENSIONS)[number];

/** Lowest to highest. Also the order ties resolve to (earlier stage wins). */
export const STAGES = ["exploring", "planning", "launching", "scaling"] as const;
export type Stage = (typeof STAGES)[number];

/** Mailchimp tag names follow docs/analytics-plan.md section 4 (underscores). */
export type StageTag = `stage_${Stage}`;

/** Topics that need Anita's (and possibly her attorney's) review. */
export type ReviewFlag = "licensing" | "clinical-scope" | "financial";

export type QuizOption = {
  id: string;
  label: string;
  /** Points per dimension. Missing dimensions score 0. Whole numbers >= 0. */
  points: Partial<Record<Dimension, number>>;
  /** Status-question options only: sets or limits the stage. */
  stageRule?: "owner" | "cap-at-planning";
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: QuizOption[];
  reviewFlags: ReviewFlag[];
};

/** questionId -> optionId */
export type QuizAnswers = Record<string, string>;

export type DimensionLevel = "early" | "building" | "strong";

export type DimensionResult = {
  dimension: Dimension;
  label: string;
  points: number;
  maxPoints: number;
  /** Whole-number percent for display. */
  percent: number;
  level: DimensionLevel;
};

export type QuizResult = {
  quizId: typeof QUIZ_ID;
  stage: Stage;
  /** Mailchimp tag to apply. */
  tag: StageTag;
  /** Sum of all dimension points. */
  totalPoints: number;
  maxPoints: number;
  /** Whole-number percent for display. Stage uses exact comparison. */
  overallPercent: number;
  /** In DIMENSIONS order. */
  dimensions: DimensionResult[];
  /** Highest-scoring dimension, or null when every dimension is equal. */
  strongest: Dimension | null;
  /** Lowest-scoring dimension: the suggested next focus. */
  focusArea: Dimension;
  disclaimer: string;
};

export type QuizErrorCode =
  | "invalid-type"
  | "missing-answer"
  | "unknown-question"
  | "unknown-option";

export type QuizError = { questionId: string | null; code: QuizErrorCode };

export type QuizOutcome = { ok: true; result: QuizResult } | { ok: false; errors: QuizError[] };
