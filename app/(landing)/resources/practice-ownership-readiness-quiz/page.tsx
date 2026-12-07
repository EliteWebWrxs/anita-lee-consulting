import type { Metadata } from "next";
import Link from "next/link";
import { ContentText } from "@/components/content/needed";
import { JsonLd } from "@/components/seo/json-ld";
import { QuizDisclaimer, ReadinessQuiz } from "@/components/tools/readiness-quiz";
import { isRenderable } from "@/lib/content/needed";
import { QUIZ } from "@/lib/pages/quiz";
import { routes, TOOL_SLUGS } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";
import { webApplicationGraph } from "@/lib/seo/schema";
import { QUIZ_CONTENT_STATUS } from "@/lib/tools/readiness-quiz";
import { buttonClass } from "@/components/ui/button";

const PATH = routes.freeResource(TOOL_SLUGS.quiz);

export function generateMetadata(): Metadata {
  return pageMetadata({ ...QUIZ.seo, path: PATH });
}

/**
 * Readiness self-check landing (docs/design-spec.md 4.15, 4.16). The quiz
 * starts in place; the content's "Start the self-check" button jumps to it.
 */
export default function QuizPage() {
  return (
    <>
      <JsonLd nodes={webApplicationGraph({ path: PATH, name: QUIZ.heading, description: QUIZ.seo.description })} />
      <section aria-labelledby="quiz-heading" className="pt-10 pb-8 lg:pt-14 lg:pb-10">
        <div className="wrap max-w-[56rem] text-center">
          <p className="eyebrow">{QUIZ.eyebrow}</p>
          <h1 id="quiz-heading" className="mx-auto mt-3 max-w-[20ch] text-h1 font-semibold">{QUIZ.heading}</h1>
          <p className="mx-auto mt-5 max-w-[60ch] text-sub">{QUIZ.subhead}</p>
          <ul className="mx-auto mt-5 flex max-w-[44rem] flex-wrap justify-center gap-x-5 gap-y-2 text-small text-fg-muted">
            {QUIZ.areas.map((area) => (
              <li key={area} className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="size-1 shrink-0 bg-teal" />{area}
              </li>
            ))}
          </ul>
          <a href="#quiz" className={buttonClass({ size: "lg", className: "mt-6 w-full sm:w-auto" })}>
            {QUIZ.start}
          </a>
          {isRenderable(QUIZ.note) && (
            <p className="mx-auto mt-4 max-w-[60ch] text-small text-fg-muted">
              <ContentText text={QUIZ.note} />
            </p>
          )}
          <Link href="#quiz-disclaimer" className="mt-2 inline-flex min-h-12 items-center justify-center text-small font-semibold text-teal hover:underline">
            {QUIZ.disclaimerLink}
          </Link>
        </div>
      </section>
      <section data-tone="mist" aria-label={QUIZ.start} className="py-8 lg:py-12">
        <div className="wrap max-w-[52rem]">
          <div id="quiz" className="scroll-mt-8">
            <ReadinessQuiz />
          </div>
          <QuizDisclaimer className="mt-6 text-fg-muted" />
          {isRenderable(QUIZ_CONTENT_STATUS) && (
            <div className="mt-4 text-small text-fg-muted"><ContentText text={QUIZ_CONTENT_STATUS} /></div>
          )}
        </div>
      </section>
    </>
  );
}
