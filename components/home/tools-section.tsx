import Link from "next/link";
import { RevenueDialEmpty } from "@/components/rings/revenue-dial";
import { SegmentedRing } from "@/components/rings/segmented-ring";
import { buttonClass } from "@/components/ui/button";
import type { HomeContent } from "@/lib/home/content";

/** Tools (5.1 §4), mist room. Asymmetric 7/5 split; the calculator panel carries the primary audience. */
export function ToolsSection({ tools }: { tools: HomeContent["tools"] }) {
  const { calculator, quiz } = tools;
  return (
    <section data-tone="mist" aria-labelledby="tools-heading" className="room">
      <div className="wrap">
        <h2 id="tools-heading" className="max-w-[20ch] text-h2 font-semibold">
          {tools.heading}
        </h2>
        <div className="mt-10 grid grid-cols-4 items-start gap-4 md:grid-cols-8 md:gap-6 lg:grid-cols-12">
          <article aria-labelledby="tool-calculator" className="col-span-4 bg-white p-6 md:col-span-8 md:p-8 lg:col-span-7 lg:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
              <RevenueDialEmpty size={120} />
              <div>
                <h3 id="tool-calculator" className="text-h3 font-semibold">
                  {calculator.title}
                </h3>
                <p className="mt-3 max-w-[52ch]">{calculator.body}</p>
                <Link href={calculator.cta.href} className={buttonClass({ variant: "primary", className: "mt-6 w-full sm:w-auto" })}>
                  {calculator.cta.label}
                </Link>
                <p className="mt-3 text-small text-ink-muted">{calculator.note}</p>
              </div>
            </div>
          </article>
          <article aria-labelledby="tool-quiz" className="col-span-4 bg-white p-6 md:col-span-8 md:p-8 lg:col-span-5 lg:p-10">
            <SegmentedRing n={11} done={0} size={96} />
            <h3 id="tool-quiz" className="mt-6 text-h3 font-semibold">
              {quiz.title}
            </h3>
            <p className="mt-3 max-w-[52ch]">{quiz.body}</p>
            <Link href={quiz.cta.href} className={buttonClass({ variant: "secondary", className: "mt-6 w-full sm:w-auto" })}>
              {quiz.cta.label}
            </Link>
            <p className="mt-3 text-small text-ink-muted">{quiz.note}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
