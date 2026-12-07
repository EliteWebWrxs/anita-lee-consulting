"use client";

import { startTransition, useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ContentText } from "@/components/content/needed";
import { SignupForm } from "@/components/forms/signup-form";
import { StageRing } from "@/components/rings/stage-ring";
import { ArrowLink, Button, ButtonLink, buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { isRenderable } from "@/lib/content/needed";
import { QUESTION_TEXT, QUIZ } from "@/lib/pages/quiz";
import { track } from "@/lib/analytics/events";
import { DIMENSIONS, QUESTIONS, QUIZ_ID, STAGE_THRESHOLDS_PERCENT, type QuizResult } from "@/lib/tools/readiness-quiz";
import { runQuiz, type QuizState } from "./quiz-actions";
import { FieldError } from "@/components/ui/label";

const TOTAL = QUESTIONS.length;
const noop = () => () => {};
const ARC_LABELS = { align: "Align", build: "Build", create: "Create" } as const;

/**
 * "Are you ready to own a practice?" self-check (docs/design-spec.md 4.15).
 * Without JS all 11 questions render in one form. With JS: one question per
 * screen, answer clicks advance, and focus moves to each new legend. Scoring runs on the
 * server (lib/tools/readiness-quiz); answers are not stored.
 * analytics: quiz_start on the first answer, quiz_complete with the stage only.
 */
export function ReadinessQuiz() {
  const [state, action, pending] = useActionState<QuizState, FormData>(runQuiz, { status: "idle" });
  // True after hydration: one question per screen. Server and no-JS render all questions.
  const enhanced = useSyncExternalStore(noop, () => true, () => false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [missing, setMissing] = useState<string | null>(null);
  const [cleared, setCleared] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const legendRefs = useRef<(HTMLLegendElement | null)[]>([]);
  const resultRef = useRef<HTMLHeadingElement>(null);

  const started = useRef(false);
  useEffect(() => {
    if (state.status !== "done") return;
    resultRef.current?.focus();
    track("quiz_complete", { quiz_id: QUIZ_ID, result_stage: state.result.stage });
  }, [state]);

  const shown: QuizState = cleared ? { status: "idle" } : state;
  const serverMissing = new Set(shown.status === "invalid" ? shown.errors.map((e) => e.questionId) : []);
  const answeredCount = QUESTIONS.filter((question) => Boolean(answers[question.id])).length;
  const progress = (answeredCount / TOTAL) * 100;

  const goTo = (index: number) => {
    setStep(index);
    setMissing(null);
    requestAnimationFrame(() => legendRefs.current[index]?.focus());
  };

  const submitAnswers = (form: HTMLFormElement, latest?: { questionId: string; value: string }) => {
    const data = new FormData(form);
    // Include the final click directly; React's answer state may not have updated yet.
    if (latest) data.set(latest.questionId, latest.value);
    setCleared(false);
    startTransition(() => action(data));
  };

  const next = (e: React.FormEvent<HTMLFormElement>) => {
    if (!enhanced) return;
    e.preventDefault();
    if (pending) return;
    const question = QUESTIONS[step];
    if (!question) return;
    if (!answers[question.id]) {
      setMissing(question.id);
      legendRefs.current[step]?.focus();
      return;
    }
    if (step < TOTAL - 1) return goTo(step + 1);
    submitAnswers(e.currentTarget);
  };

  const retake = () => {
    if (!window.confirm(QUIZ.result.retakeConfirm)) return;
    formRef.current?.reset();
    setAnswers({});
    setCleared(true);
    goTo(0);
  };

  if (shown.status === "done") {
    return <QuizResultView result={shown.result} capped={answers.status === "a"} headingRef={resultRef} onRetake={retake} />;
  }

  return (
    <form ref={formRef} action={action} onSubmit={next} noValidate className="border border-line bg-white p-5 sm:p-8 lg:p-10">
      {QUESTIONS.map((question, index) => {
        const text = QUESTION_TEXT[question.id];
        const invalid = missing === question.id || serverMissing.has(question.id);
        const hidden = enhanced && index !== step;
        return (
          <div key={question.id} hidden={hidden} className={enhanced ? "quiz-step" : "mb-12"}>
            <div className="border-b border-line pb-5">
              <div className="flex items-center justify-between gap-4 text-small">
                <p className="font-semibold text-teal">{QUIZ.progress(index + 1, TOTAL)}</p>
                <span className="tabular-nums text-fg-muted">{Math.round(progress)}%</span>
              </div>
              <div
                role="progressbar"
                aria-label="Questions answered"
                aria-valuemin={0}
                aria-valuemax={TOTAL}
                aria-valuenow={answeredCount}
                aria-valuetext={`${answeredCount} of ${TOTAL} questions answered`}
                className="mt-3 h-2 overflow-hidden bg-line"
              >
                <div className="h-full bg-teal transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <fieldset disabled={pending} aria-describedby={invalid ? `${question.id}-error` : undefined} className="mt-6 min-w-0">
              <legend
                ref={(el) => {
                  legendRefs.current[index] = el;
                }}
                tabIndex={-1}
                className="w-full font-serif text-h3 font-semibold focus:outline-none"
              >
                {text?.prompt ?? question.prompt}
              </legend>
              {invalid && (
                <FieldError id={`${question.id}-error`} role="alert" className="mt-4">
                  <Icon name="error" size={16} className="mt-0.5" />
                  <span>{QUIZ.chooseOne}</span>
                </FieldError>
              )}
              <div className="mt-6 flex flex-col gap-3">
                {question.options.map((option) => (
                  <label key={option.id} className="flex min-h-16 cursor-pointer items-start gap-3 border border-input bg-paper/50 px-4 py-4 text-ui leading-relaxed transition-colors duration-200 hover:border-teal hover:bg-mist/50 has-checked:border-teal has-checked:bg-mist has-checked:shadow-[inset_3px_0_0_var(--color-teal)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal motion-reduce:transition-none sm:gap-4 sm:px-5">
                    <input
                      type="radio"
                      name={question.id}
                      value={option.id}
                      required
                      onClick={(event) => {
                        if (!enhanced || pending || event.detail === 0) return;
                        if (index < TOTAL - 1) {
                          goTo(index + 1);
                        } else if (event.currentTarget.form) {
                          submitAnswers(event.currentTarget.form, { questionId: question.id, value: option.id });
                        }
                      }}
                      onChange={() => {
                        if (!started.current) {
                          started.current = true;
                          track("quiz_start", { quiz_id: QUIZ_ID });
                        }
                        setAnswers((a) => ({ ...a, [question.id]: option.id }));
                        setMissing(null);
                      }}
                      className="mt-0.5 size-5 shrink-0 accent-teal"
                    />
                    <span className="min-w-0">{text?.options[option.id] ?? option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        );
      })}
      {(!enhanced || step === TOTAL - 1) && shown.status === "invalid" && !missing && (
        <FieldError role="alert" className="mt-4">
          <Icon name="error" size={16} className="mt-0.5" />
          <span>{QUIZ.chooseOne}</span>
        </FieldError>
      )}
      <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-6 sm:mt-8">
        {enhanced && step > 0 && (
          <Button type="button" variant="text" onClick={() => goTo(step - 1)} className="shrink-0 whitespace-nowrap">
            <span aria-hidden="true">←</span> {QUIZ.back}
          </Button>
        )}
        <Button type="submit" size="lg" loading={pending} loadingLabel={QUIZ.scoring} className="ml-auto min-w-0 flex-1 sm:min-w-36 sm:flex-none">
          {!enhanced || step === TOTAL - 1 ? QUIZ.seeResult : QUIZ.next}
        </Button>
      </div>
    </form>
  );
}

function QuizResultView({
  result,
  capped,
  headingRef,
  onRetake,
}: {
  result: QuizResult;
  capped: boolean;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onRetake: () => void;
}) {
  const stage = QUIZ.stages[result.stage];
  const focus = QUIZ.focus[result.focusArea];
  const label = (d: keyof typeof QUIZ.dimensionLabels) => QUIZ.dimensionLabels[d];
  const focusShare = result.dimensions.find((d) => d.dimension === result.focusArea);
  const tied = result.dimensions.filter((d) => d.dimension !== result.focusArea && focusShare && d.points * focusShare.maxPoints === focusShare.points * d.maxPoints);
  const showCapped = capped && result.stage === "planning" && (result.totalPoints / Math.max(result.maxPoints, 1)) * 100 >= STAGE_THRESHOLDS_PERCENT.launching;
  const caption = QUIZ.result.arcCaption(stage.arc);

  return (
    <div aria-live="polite" className="space-y-6">
      <section aria-labelledby="quiz-result-heading" className="border border-line bg-white p-5 sm:p-8 lg:p-10">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:gap-8 sm:text-left">
          <StageRing stage={result.stage} labels={ARC_LABELS} />
          <div>
            <p className="eyebrow">{QUIZ.result.eyebrow}</p>
            <h2 id="quiz-result-heading" ref={headingRef} tabIndex={-1} className="mt-2 text-h2 font-semibold focus:outline-none">
              {stage.heading}
            </h2>
            {showCapped && <p className="mt-3">{QUIZ.result.cappedNote}</p>}
            <p className="mt-3 text-small">
              {caption.lead}
              <strong>{caption.arc}</strong>
              {caption.tail}
            </p>
            {isRenderable(QUIZ.result.arcNeeded) && (
              <div className="mt-2">
                <ContentText text={QUIZ.result.arcNeeded} />
              </div>
            )}
          </div>
        </div>

        <p className="mt-6 max-w-[60ch]">{stage.meaning}</p>
      </section>

      <section aria-labelledby="quiz-focus" className="border border-line border-t-2 border-t-teal bg-white p-5 sm:p-8">
        <h3 id="quiz-focus" className="text-h4 font-semibold">
          {QUIZ.result.focusHeading(label(result.focusArea))}
        </h3>
        {tied.length > 0 && <p className="mt-2 text-small">{QUIZ.result.tie(label(result.focusArea), tied.map((d) => label(d.dimension)).join(", "))}</p>}
        {focus.review && isRenderable(QUIZ.reviewNeeded) && (
          <div className="mt-2">
            <ContentText text={QUIZ.reviewNeeded} />
          </div>
        )}
        <p className="mt-3">{focus.body}</p>
        <p className="mt-3">{focus.step}</p>
        <ArrowLink href={focus.link.href} className="mt-3">
          {focus.link.label}
        </ArrowLink>
      </section>

      <section aria-labelledby="quiz-strongest" className="border-l-2 border-teal bg-paper px-5 py-4 sm:px-8">
        {result.strongest ? (
          <>
            <h3 id="quiz-strongest" className="text-h4 font-semibold">
              {QUIZ.result.strongestHeading(label(result.strongest))}
            </h3>
            <p className="mt-2">{QUIZ.result.strongestLine}</p>
          </>
        ) : (
          <p id="quiz-strongest">{QUIZ.result.allEven}</p>
        )}
      </section>

      <section aria-labelledby="quiz-areas" className="border border-line bg-white p-5 sm:p-8">
        <h3 id="quiz-areas" className="text-h4 font-semibold">
          {QUIZ.result.allAreas}
        </h3>
        <ul className="mt-4 border-t border-line">
          {DIMENSIONS.map((dimension) => {
            const d = result.dimensions.find((r) => r.dimension === dimension);
            if (!d) return null;
            return (
              <li key={dimension} className="border-b border-line py-3">
                <div className="flex items-start justify-between gap-4">
                  <span className="min-w-0">
                    {label(dimension)}
                    {dimension === result.focusArea && <span className="mt-1 block text-small font-semibold text-brass-ink">{QUIZ.result.suggested}</span>}
                  </span>
                  <span className="shrink-0 pt-1 text-small font-semibold">{QUIZ.levelLabels[d.level]}</span>
                </div>
                <div aria-hidden="true" className="mt-3 h-2 bg-line">
                  <div className="h-2 bg-teal" style={{ width: `${d.percent}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="quiz-steps" className="border border-line bg-white p-5 sm:p-8">
        <h3 id="quiz-steps" className="text-h4 font-semibold">
          {QUIZ.result.nextSteps}
        </h3>
        <ol className="mt-4 flex list-decimal flex-col gap-2 pl-5">
          {stage.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <ButtonLink href={stage.primary.href} size="lg">
            {stage.primary.label}
          </ButtonLink>
          {stage.secondary && <ArrowLink href={stage.secondary.href}>{stage.secondary.label}</ArrowLink>}
        </div>
      </section>

      <section data-tone="dark" aria-labelledby="quiz-email-heading" className="p-5 sm:p-8">
        <h3 id="quiz-email-heading" className="text-h3 font-semibold">{QUIZ.capture.heading}</h3>
        <p className="mt-3 mb-6 text-fg-muted">{QUIZ.capture.body}</p>
        <SignupForm
          formLocation="quiz_result"
          leadSource="quiz"
          quizStage={result.stage}
          headingLevel={3}
          buttonLabel={QUIZ.capture.button}
          successCopy={{ heading: QUIZ.capture.success }}
        />
      </section>

      <button type="button" onClick={onRetake} className={buttonClass({ variant: "text", className: "w-full sm:w-auto" })}>
        {QUIZ.result.retake}
      </button>
    </div>
  );
}

/** Disclaimer at full contrast and readable size, with the review marker in development. */
export function QuizDisclaimer({ className }: { className?: string }) {
  return (
    <p id="quiz-disclaimer" className={`text-small ${className ?? ""}`}>
      {isRenderable(QUIZ.reviewNeeded) && (
        <>
          <ContentText text={QUIZ.reviewNeeded} />{" "}
        </>
      )}
      {QUIZ.disclaimer}
    </p>
  );
}
