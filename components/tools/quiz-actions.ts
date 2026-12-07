"use server";

import { QUESTIONS, scoreQuiz, type QuizError, type QuizResult } from "@/lib/tools/readiness-quiz";

export type QuizState = { status: "idle" } | { status: "invalid"; errors: QuizError[] } | { status: "done"; result: QuizResult };

/** Scores the quiz on the server. Answers are not stored. */
export async function runQuiz(_prev: QuizState, form: FormData): Promise<QuizState> {
  const answers: Record<string, string> = {};
  for (const question of QUESTIONS) {
    const value = form.get(question.id);
    if (typeof value === "string") answers[question.id] = value;
  }
  const outcome = scoreQuiz(answers);
  return outcome.ok ? { status: "done", result: outcome.result } : { status: "invalid", errors: outcome.errors };
}
