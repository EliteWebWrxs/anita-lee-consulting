import type { Metadata } from "next";
import Link from "next/link";
import { ContentText } from "@/components/content/needed";
import { ToolLanding } from "@/components/content/resource-landing";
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
      <ToolLanding
        eyebrow={QUIZ.eyebrow}
        heading={QUIZ.heading}
        width="narrow"
        intro={
          <>
            <p className="text-[1.125rem]">{QUIZ.subhead}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {QUIZ.areas.map((area) => (
                <li key={area} className="rounded-pill border border-line px-3 py-1 text-small">
                  {area}
                </li>
              ))}
            </ul>
            <a href="#quiz" className={buttonClass({ size: "lg", className: "mt-6 w-full sm:w-auto" })}>
              {QUIZ.start}
            </a>
            {isRenderable(QUIZ.note) && (
              <p className="mt-4 text-small">
                <ContentText text={QUIZ.note} />
              </p>
            )}
            <p className="mt-2">
              <Link href="#quiz-disclaimer" className="inline-flex min-h-12 items-center text-small font-semibold text-teal hover:underline">
                {QUIZ.disclaimerLink}
              </Link>
            </p>
            {isRenderable(QUIZ_CONTENT_STATUS) && (
              <div className="mt-2">
                <ContentText text={QUIZ_CONTENT_STATUS} />
              </div>
            )}
          </>
        }
      >
        <div id="quiz" className="scroll-mt-20">
          <ReadinessQuiz />
        </div>
        <QuizDisclaimer className="mt-12 border-t border-line pt-6" />
      </ToolLanding>
    </>
  );
}
