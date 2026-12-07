"use client";

import { useActionState } from "react";
import { DIMENSION_LABELS, QUESTIONS, QUIZ_CONTENT_STATUS, STAGE_LABELS } from "@/lib/tools/readiness-quiz";
import { SignupForm } from "@/components/forms/signup-form";
import { runQuiz, type QuizState } from "./quiz-actions";

/**
 * "Are You Ready to Own a Practice?" self-reflection quiz. Plain radio
 * groups; scoring runs on the server (lib/tools/readiness-quiz).
 * analytics: `quiz_start` on first answer, `quiz_complete` with `result_stage` on result.
 */
export function ReadinessQuiz() {
  const [state, action, pending] = useActionState<QuizState, FormData>(runQuiz, { status: "idle" });
  const missing = new Set(state.status === "invalid" ? state.errors.map((e) => e.questionId) : []);

  return (
    <>
      <p>{QUIZ_CONTENT_STATUS}</p>
      <form action={action}>
        <ol>
          {QUESTIONS.map((question) => (
            <li key={question.id}>
              <fieldset aria-invalid={missing.has(question.id) || undefined}>
                <legend>{question.prompt}</legend>
                {missing.has(question.id) && <p>Choose one answer.</p>}
                {question.options.map((option) => (
                  <p key={option.id}>
                    <input type="radio" id={`${question.id}-${option.id}`} name={question.id} value={option.id} required />
                    <label htmlFor={`${question.id}-${option.id}`}>{option.label}</label>
                  </p>
                ))}
              </fieldset>
            </li>
          ))}
        </ol>
        <button type="submit" disabled={pending}>
          {pending ? "Scoring…" : "See my result"}
        </button>
      </form>

      <section aria-labelledby="quiz-result" aria-live="polite">
        <h2 id="quiz-result">Your result</h2>
        {state.status === "idle" && <p>Answer every question, then select “See my result”.</p>}
        {state.status === "invalid" && <p>Please answer every question.</p>}
        {state.status === "done" && (
          <>
            <p>Stage: {STAGE_LABELS[state.result.stage]}</p>
            <ul>
              {state.result.dimensions.map((d) => (
                <li key={d.dimension}>
                  {d.label}: {d.percent}% ({d.level})
                </li>
              ))}
            </ul>
            <p>Suggested next focus: {DIMENSION_LABELS[state.result.focusArea]}</p>
            <p>{state.result.disclaimer}</p>
            <SignupForm
              formLocation="quiz_result"
              leadSource="quiz"
              quizStage={state.result.stage}
              heading="Get next steps for your stage by email"
              buttonLabel="Email me"
            />
          </>
        )}
      </section>
    </>
  );
}
