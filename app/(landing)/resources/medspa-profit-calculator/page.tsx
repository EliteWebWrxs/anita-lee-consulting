import type { Metadata } from "next";
import Link from "next/link";
import { ContentText } from "@/components/content/needed";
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
      <section aria-labelledby="calculator-heading" className="pt-10 pb-8 lg:pt-14 lg:pb-10">
        <div className="wrap max-w-[76rem]">
          <div className="mx-auto max-w-[48rem] text-center">
            <p className="eyebrow">{CALCULATOR.eyebrow}</p>
            <h1 id="calculator-heading" className="mt-3 text-h1 font-semibold">{CALCULATOR.heading}</h1>
            <p className="mx-auto mt-5 max-w-[60ch] text-sub">{CALCULATOR.subhead}</p>
            <Link href="#calculator-disclaimer" className="mt-3 inline-flex min-h-12 items-center justify-center text-small font-semibold text-teal hover:underline">
              {CALCULATOR.disclaimerChip}
            </Link>
          </div>
          <ol className="mt-8 grid gap-5 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {CALCULATOR.howTo.map((step, index) => (
              <li key={step} className="flex items-start gap-3 text-small">
                <span aria-hidden="true" className="w-6 shrink-0 whitespace-nowrap font-serif text-h4 font-semibold text-teal">{String(index + 1).padStart(2, "0")}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-5 max-w-[60ch] text-center text-small text-fg-muted">{CALCULATOR.howToNote}</p>
          {isRenderable(CALCULATOR.privacy) && (
            <p className="mx-auto mt-3 max-w-[60ch] text-center text-small text-fg-muted"><ContentText text={CALCULATOR.privacy} /></p>
          )}
        </div>
      </section>
      <section data-tone="mist" aria-label={CALCULATOR.heading} className="py-8 lg:py-12">
        <div className="wrap max-w-[76rem]">
          <MedspaCalculator />
          <div id="calculator-disclaimer" className="mx-auto mt-8 max-w-[64ch] scroll-mt-8 border-t border-line pt-6 text-fg-muted">
            <CalculatorDisclaimer />
            <p className="mt-4 text-small">{CALCULATOR.madeBy}</p>
          </div>
        </div>
      </section>
    </>
  );
}
