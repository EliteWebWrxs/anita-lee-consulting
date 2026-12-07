import type { Metadata } from "next";
import Link from "next/link";
import { ContentText } from "@/components/content/needed";
import { ToolLanding } from "@/components/content/resource-landing";
import { JsonLd } from "@/components/seo/json-ld";
import { CalculatorDisclaimer, MedspaCalculator } from "@/components/tools/medspa-calculator";
import { isRenderable } from "@/lib/content/needed";
import { CALCULATOR } from "@/lib/pages/calculator";
import { routes, TOOL_SLUGS } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";
import { webApplicationGraph } from "@/lib/seo/schema";

const PATH = routes.freeResource(TOOL_SLUGS.calculator);

export function generateMetadata(): Metadata {
  return pageMetadata({ ...CALCULATOR.seo, path: PATH });
}

/** MedSpa profit calculator landing (docs/design-spec.md 4.14, 4.16). Copy: lib/pages/calculator.ts. */
export default function CalculatorPage() {
  return (
    <>
      <JsonLd nodes={webApplicationGraph({ path: PATH, name: CALCULATOR.heading, description: CALCULATOR.seo.description })} />
      <ToolLanding
        eyebrow={CALCULATOR.eyebrow}
        heading={CALCULATOR.heading}
        width="wide"
        intro={
          <>
            <p className="text-[1.125rem]">{CALCULATOR.subhead}</p>
            <p className="mt-3">
              <Link href="#calculator-disclaimer" className="inline-flex min-h-12 items-center rounded-pill border border-line px-4 text-small font-semibold hover:border-teal">
                {CALCULATOR.disclaimerChip}
              </Link>
            </p>
            {isRenderable(CALCULATOR.privacy) && (
              <p className="mt-3 text-small">
                <ContentText text={CALCULATOR.privacy} />
              </p>
            )}
            <ol className="mt-6 flex list-decimal flex-col gap-1 pl-5">
              {CALCULATOR.howTo.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="mt-3 text-small">{CALCULATOR.howToNote}</p>
          </>
        }
      >
        <MedspaCalculator />
        <div id="calculator-disclaimer" className="mt-12 scroll-mt-20 border-t border-line pt-6">
          <CalculatorDisclaimer />
        </div>
        <p className="mt-6 text-small text-fg-muted">{CALCULATOR.madeBy}</p>
      </ToolLanding>
    </>
  );
}
