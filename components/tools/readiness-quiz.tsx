"use client";

import { startTransition, useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ContentText } from "@/components/content/needed";
import { SignupForm } from "@/components/forms/signup-form";
import { SegmentedRing } from "@/components/rings/segmented-ring";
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
 * screen, no auto-advance, focus to each new legend. Scoring runs on the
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

  const goTo = (index: number) => {
    setStep(index);
    setMissing(null);
    requestAnimationFrame(() => legendRefs.current[index]?.focus());
  };

  const next = (e: React.FormEvent<HTMLFormElement>) => {
    if (!enhanced) return;
    e.preventDefault();
    const question = QUESTIONS[step];
    if (!question) return;
    if (!answers[question.id]) {
      setMissing(question.id);
      legendRefs.current[step]?.focus();
      return;
    }
    if (step < TOTAL - 1) return goTo(step + 1);
    setCleared(false);
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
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
    <form ref={formRef} action={action} onSubmit={next} noValidate>
      {QUESTIONS.map((question, index) => {
        const text = QUESTION_TEXT[question.id];
        const invalid = missing === question.id || serverMissing.has(question.id);
        const hidden = enhanced && index !== step;
        return (
          <fieldset key={question.id} hidden={hidden} aria-describedby={invalid ? `${question.id}-error` : undefined} className={enhanced ? "quiz-step" : "mb-12"}>
            <div className="flex min-h-12 items-center gap-3">
              <SegmentedRing n={TOTAL} done={index} current={index} size={56} />
              <p className="flex-1 text-ui font-semibold">{QUIZ.progress(index + 1, TOTAL)}</p>
              {enhanced && index > 0 && (
                <button type="button" onClick={() => goTo(index - 1)} className={buttonClass({ variant: "text" })}>
                  {QUIZ.back}
                </button>
              )}
            </div>
            <legend
              ref={(el) => {
                legendRefs.current[index] = el;
              }}
              tabIndex={-1}
              className="float-left mt-6 w-full font-serif text-h3 font-semibold focus:outline-none"
            >
              {text?.prompt ?? question.prompt}
            </legend>
            <div className="clear-both pt-1">
              {invalid && (
                <FieldError id={`${question.id}-error`} className="mt-3">
                  <Icon name="error" size={16} className="mt-0.5" />
                  <span>{QUIZ.chooseOne}</span>
                </FieldError>
              )}
              <div className={`mt-5 flex flex-col gap-3 ${invalid ? "border-l-2 border-danger pl-3" : ""}`}>
                {question.options.map((option) => (
                  <label key={option.id} className="flex min-h-14 cursor-pointer items-center gap-3 border-[1.5px] border-ink-muted bg-white px-4 py-3 has-checked:border-2 has-checked:border-teal has-checked:bg-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal">
                    <input
                      type="radio"
                      name={question.id}
                      value={option.id}
                      required
                      onChange={() => {
                        if (!started.current) {
                          started.current = true;
                          track("quiz_start", { quiz_id: QUIZ_ID });
                        }
                        setAnswers((a) => ({ ...a, [question.id]: option.id }));
                        setMissing(null);
                      }}
                      className="h-5 w-5 shrink-0 accent-teal"
                    />
                    <span>{text?.options[option.id] ?? option.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </fieldset>
        );
      })}
      {(!enhanced || step === TOTAL - 1) && shown.status === "invalid" && !missing && (
        <FieldError role="alert" className="mb-4">
          <Icon name="error" size={16} className="mt-0.5" />
          <span>{QUIZ.chooseOne}</span>
        </FieldError>
      )}
      <Button type="submit" size="lg" loading={pending} loadingLabel={QUIZ.scoring} className="mt-8 w-full sm:w-auto">
        {!enhanced || step === TOTAL - 1 ? QUIZ.seeResult : QUIZ.next}
      </Button>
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
    <div aria-live="polite">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
        <StageRing stage={result.stage} labels={ARC_LABELS} />
        <div>
          <p className="eyebrow">{QUIZ.result.eyebrow}</p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-2 text-h2 font-semibold focus:outline-none">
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

      <p className="mt-8 max-w-[60ch]">{stage.meaning}</p>

      <section aria-labelledby="quiz-focus" className="mt-10">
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

      <section aria-labelledby="quiz-strongest" className="mt-10">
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

      <section aria-labelledby="quiz-areas" className="mt-10">
        <h3 id="quiz-areas" className="text-h4 font-semibold">
          {QUIZ.result.allAreas}
        </h3>
        <ul className="mt-4 border-t border-line">
          {DIMENSIONS.map((dimension) => {
            const d = result.dimensions.find((r) => r.dimension === dimension);
            if (!d) return null;
            return (
              <li key={dimension} className="border-b border-line py-3">
                <div className="flex items-baseline justify-between gap-4">
                  <span>
                    {label(dimension)}
                    {dimension === result.focusArea && <span className="ml-2 text-small font-semibold text-brass-ink">{QUIZ.result.suggested}</span>}
                  </span>
                  <span className="text-small font-semibold">{QUIZ.levelLabels[d.level]}</span>
                </div>
                <div aria-hidden="true" className="mt-2 h-1 bg-line">
                  <div className="h-1 bg-teal" style={{ width: `${d.percent}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="quiz-steps" className="mt-10">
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

      <div className="mt-12 border-t-2 border-teal bg-white p-6">
        <p className="mb-4">{QUIZ.capture.body}</p>
        <SignupForm
          formLocation="quiz_result"
          leadSource="quiz"
          quizStage={result.stage}
          heading={QUIZ.capture.heading}
          headingLevel={3}
          buttonLabel={QUIZ.capture.button}
          successCopy={{ heading: QUIZ.capture.success }}
        />
      </div>

      <button type="button" onClick={onRetake} className={buttonClass({ variant: "text", className: "mt-8" })}>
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
