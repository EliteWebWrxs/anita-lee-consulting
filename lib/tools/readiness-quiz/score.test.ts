import { describe, expect, it } from "vitest";
import { QUESTIONS, QUIZ_DISCLAIMER } from "./questions";
import { maxPointsByDimension, scoreQuiz, stageTag, validateAnswers } from "./score";
import { DIMENSIONS, STAGES, type QuizAnswers, type QuizResult } from "./types";

const SCORED = QUESTIONS.filter((q) => q.id !== "status");
const OPTION_FOR_POINTS = ["a", "b", "c", "d"] as const;

/** Spreads `total` points over the scored questions in order (3 each, then the rest). */
function answersFor(status: "a" | "b" | "c" | "d", total: number): QuizAnswers {
  const answers: QuizAnswers = { status };
  let remaining = total;
  for (const q of SCORED) {
    const p = Math.min(3, remaining);
    remaining -= p;
    answers[q.id] = OPTION_FOR_POINTS[p] ?? "a";
  }
  if (remaining > 0) throw new Error("total too high");
  return answers;
}

/** Sets points per question id; others score 0. */
function answersWith(points: Record<string, 0 | 1 | 2 | 3>, status: "a" | "b" | "c" | "d" = "b"): QuizAnswers {
  const answers: QuizAnswers = { status };
  for (const q of SCORED) answers[q.id] = OPTION_FOR_POINTS[points[q.id] ?? 0];
  return answers;
}

function result(answers: unknown): QuizResult {
  const outcome = scoreQuiz(answers);
  if (!outcome.ok) throw new Error(JSON.stringify(outcome.errors));
  return outcome.result;
}

describe("quiz content", () => {
  it("has 8-12 questions with unique ids", () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(8);
    expect(QUESTIONS.length).toBeLessThanOrEqual(12);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
  });

  it("has at least two options per question with unique ids", () => {
    for (const q of QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(new Set(q.options.map((o) => o.id)).size).toBe(q.options.length);
    }
  });

  it("uses whole, non-negative points on known dimensions only", () => {
    for (const q of QUESTIONS) {
      for (const o of q.options) {
        for (const [d, p] of Object.entries(o.points)) {
          expect(DIMENSIONS).toContain(d);
          expect(Number.isInteger(p) && p >= 0).toBe(true);
        }
      }
    }
  });

  it("gives every dimension the same maximum, so each counts equally", () => {
    const max = maxPointsByDimension();
    const values = DIMENSIONS.map((d) => max[d]);
    expect(new Set(values).size).toBe(1);
    expect(values[0]).toBe(6);
  });

  it("lets every scored question score 0", () => {
    for (const q of SCORED) {
      expect(q.options.some((o) => Object.values(o.points).every((p) => p === 0))).toBe(true);
    }
  });

  it("flags the state-rules question for licensing review", () => {
    expect(QUESTIONS.find((q) => q.id === "state-rules")?.reviewFlags).toContain("licensing");
  });

  it("never tells anyone they are ready or allowed", () => {
    const text = QUESTIONS.flatMap((q) => [q.prompt, ...q.options.map((o) => o.label)]).join(" ").toLowerCase();
    expect(text).not.toMatch(/you('| a)re ready|allowed to|you can legally/);
  });

  it("retains the approved self-reflection disclaimer without review markers", () => {
    expect(QUIZ_DISCLAIMER).toContain("self-reflection tool");
    expect(QUIZ_DISCLAIMER).not.toContain("[NEEDED");
  });
});

describe("stage boundaries (max 30 points: planning from 12, launching from 21)", () => {
  it.each([
    [0, "exploring"],
    [11, "exploring"],
    [12, "planning"],
    [20, "planning"],
    [21, "launching"],
    [30, "launching"],
  ] as const)("%i points -> %s", (total, stage) => {
    const r = result(answersFor("b", total));
    expect(r.totalPoints).toBe(total);
    expect(r.maxPoints).toBe(30);
    expect(r.stage).toBe(stage);
    expect(r.tag).toBe(`stage_${stage}`);
  });

  it("reports the display percent", () => {
    expect(result(answersFor("c", 21)).overallPercent).toBe(70);
    expect(result(answersFor("c", 11)).overallPercent).toBe(37);
  });

  it("caps 'just curious' at planning even with a high score", () => {
    expect(result(answersFor("a", 30)).stage).toBe("planning");
    expect(result(answersFor("a", 21)).stage).toBe("planning");
    expect(result(answersFor("a", 20)).stage).toBe("planning");
    expect(result(answersFor("a", 11)).stage).toBe("exploring");
  });

  it("puts current owners in scaling whatever their score", () => {
    expect(result(answersFor("d", 0)).stage).toBe("scaling");
    expect(result(answersFor("d", 30)).stage).toBe("scaling");
    expect(result(answersFor("d", 30)).tag).toBe("stage_scaling");
  });

  it("maps every stage to its tag", () => {
    expect(STAGES.map(stageTag)).toEqual(["stage_exploring", "stage_planning", "stage_launching", "stage_scaling"]);
  });
});

describe("dimension results", () => {
  it("returns every dimension in fixed order with label, points and level", () => {
    const r = result(answersWith({ "clinical-experience": 3, "state-rules": 2, "personal-runway": 1 }));
    expect(r.dimensions.map((d) => d.dimension)).toEqual([...DIMENSIONS]);
    expect(r.dimensions[0]).toEqual({
      dimension: "clinical",
      label: "Clinical and licensing groundwork",
      points: 5,
      maxPoints: 6,
      percent: 83,
      level: "strong",
    });
    expect(r.dimensions[1]).toMatchObject({ dimension: "financial", points: 1, percent: 17, level: "early" });
  });

  it.each([
    [0, "early"],
    [2, "early"], // 33%
    [3, "building"], // 50%, first value at or above 40%
    [4, "building"], // 67%
    [5, "strong"], // 83%, first value at or above 70%
    [6, "strong"],
  ] as const)("financial %i/6 -> %s", (points, level) => {
    const first = Math.min(3, points) as 0 | 1 | 2 | 3;
    const second = (points - first) as 0 | 1 | 2 | 3;
    const r = result(answersWith({ "personal-runway": first, "startup-costs": second }));
    expect(r.dimensions.find((d) => d.dimension === "financial")?.level).toBe(level);
  });
});

describe("ties", () => {
  it("all equal: no strongest, focus is the first dimension", () => {
    const r = result(answersFor("b", 0));
    expect(r.strongest).toBeNull();
    expect(r.focusArea).toBe("clinical");
  });

  it("all equal at full marks: same rule", () => {
    const r = result(answersFor("b", 30));
    expect(r.strongest).toBeNull();
    expect(r.focusArea).toBe("clinical");
  });

  it("tied lowest goes to the earlier dimension", () => {
    // clinical 6, financial 6, business 2, support 6, market 2 -> business before market
    const r = result(
      answersWith({
        "clinical-experience": 3,
        "state-rules": 3,
        "personal-runway": 3,
        "startup-costs": 3,
        pricing: 2,
        "home-support": 3,
        advisors: 3,
        "ideal-client": 2,
      }),
    );
    expect(r.focusArea).toBe("business");
  });

  it("tied highest goes to the earlier dimension", () => {
    // financial 4 and market 4, everything else lower
    const r = result(
      answersWith({ "personal-runway": 2, "startup-costs": 2, "ideal-client": 2, "local-market": 2, pricing: 1 }),
    );
    expect(r.strongest).toBe("financial");
    expect(r.focusArea).toBe("clinical");
  });
});

describe("validation", () => {
  it.each([null, undefined, "a", 3, ["a"]])("rejects a non-object: %s", (raw) => {
    const v = validateAnswers(raw);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.errors).toEqual([{ questionId: null, code: "invalid-type" }]);
  });

  it("lists every unanswered question", () => {
    const v = validateAnswers({ status: "b" });
    expect(v.ok).toBe(false);
    if (!v.ok) {
      expect(v.errors).toHaveLength(SCORED.length);
      expect(v.errors.every((e) => e.code === "missing-answer")).toBe(true);
    }
  });

  it("treats null and empty string as unanswered", () => {
    const answers = { ...answersFor("b", 0), pricing: "", advisors: null };
    const outcome = scoreQuiz(answers);
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.errors).toEqual([
        { questionId: "pricing", code: "missing-answer" },
        { questionId: "advisors", code: "missing-answer" },
      ]);
    }
  });

  it("rejects unknown options and non-string answers", () => {
    const outcome = scoreQuiz({ ...answersFor("b", 0), pricing: "z", advisors: 2 });
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.errors).toEqual([
        { questionId: "pricing", code: "unknown-option" },
        { questionId: "advisors", code: "unknown-option" },
      ]);
    }
  });

  it("rejects answers to questions that do not exist", () => {
    const outcome = scoreQuiz({ ...answersFor("b", 0), favourite_colour: "a" });
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) expect(outcome.errors).toEqual([{ questionId: "favourite_colour", code: "unknown-question" }]);
  });

  it("returns the disclaimer and quiz id with every result", () => {
    const r = result(answersFor("b", 15));
    expect(r.quizId).toBe("ready-quiz");
    expect(r.disclaimer).toBe(QUIZ_DISCLAIMER);
  });
});
