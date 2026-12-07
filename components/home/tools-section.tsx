import Link from "next/link";
import { RevenueDialEmpty } from "@/components/rings/revenue-dial";
import { SegmentedRing } from "@/components/rings/segmented-ring";
import { buttonClass } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { HomeContent } from "@/lib/home/content";

/**
 * Tools (5.1 §4), mist room. Asymmetric 7/5 split, but both panels share one
 * structure (ring, title, body, then button and note on the bottom edge) and
 * stretch to the same height, so they read as a pair.
 */
export function ToolsSection({ tools }: { tools: HomeContent["tools"] }) {
  const { calculator, quiz } = tools;
  return (
    <section data-tone="mist" aria-labelledby="tools-heading" className="room">
      <div className="wrap">
        <h2 id="tools-heading" className="max-w-[20ch] text-h2 font-semibold lg:mx-auto lg:text-center">
          {tools.heading}
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-12">
          <Card aria-labelledby="tool-calculator" role="group" className="lg:col-span-7">
            <CardHeader>
              <RevenueDialEmpty size={96} />
              <CardTitle id="tool-calculator" className="mt-3">
                {calculator.title}
              </CardTitle>
              <CardDescription>{calculator.body}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Link href={calculator.cta.href} className={buttonClass({ variant: "primary", className: "w-full sm:w-auto" })}>
                {calculator.cta.label}
              </Link>
              <p className="text-small text-ink-muted">{calculator.note}</p>
            </CardFooter>
          </Card>
          <Card aria-labelledby="tool-quiz" role="group" className="lg:col-span-5">
            <CardHeader>
              <SegmentedRing n={11} done={0} size={96} />
              <CardTitle id="tool-quiz" className="mt-3">
                {quiz.title}
              </CardTitle>
              <CardDescription>{quiz.body}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Link href={quiz.cta.href} className={buttonClass({ variant: "secondary", className: "w-full sm:w-auto" })}>
                {quiz.cta.label}
              </Link>
              <p className="text-small text-ink-muted">{quiz.note}</p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  );
}
