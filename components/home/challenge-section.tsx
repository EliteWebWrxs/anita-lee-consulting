import Link from "next/link";
import { ContentText } from "@/components/content/needed";
import { ChallengeRing } from "@/components/rings/challenge-ring";
import { challengePoints, labelPosition } from "@/components/rings/geometry";
import { InView } from "@/components/rings/in-view";
import { buttonClass } from "@/components/ui/button";
import { isRenderable } from "@/lib/content/needed";
import type { HomeContent } from "@/lib/home/content";

/**
 * The challenge (5.1 §3), deep-teal room. Five points on a ring; day lines
 * and facts that are still [NEEDED] are omitted in production, so until the
 * plan exists only the ring and "Day 1…Day 5" show.
 */
export function ChallengeSection({ challenge }: { challenge: HomeContent["challenge"] }) {
  const anyDayLine = challenge.days.some((day) => isRenderable(day.line));
  const facts = challenge.facts.filter((fact) => isRenderable(fact.value));
  const days = challenge.days.slice(0, 5);

  return (
    <section data-tone="dark" aria-labelledby="challenge-heading" className="room">
      <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
        <div className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7 lg:row-start-1">
          <p className="eyebrow max-w-[30ch]">{challenge.eyebrow}</p>
          <h2 id="challenge-heading" className="mt-2 text-h2 font-semibold text-paper">
            {challenge.heading}
          </h2>
          {challenge.body.map((paragraph, i) => (
            <p key={i} className="mt-4 max-w-[60ch] text-fog">
              {paragraph}
            </p>
          ))}
        </div>

        <InView threshold={0.4} className="col-span-4 mt-10 md:col-span-8 lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:flex lg:flex-col lg:items-center lg:justify-center">
          <div className="relative mx-auto w-[240px] max-w-full lg:w-[320px]">
            <ChallengeRing size={320} />
            {/* Desktop: day labels around the ring at radius 68 units (decorative; the list below carries them). */}
            <div aria-hidden="true" className="hidden lg:block">
              {challengePoints().map((_, i) => (
                <span
                  key={i}
                  className="eyebrow absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-fog"
                  style={labelPosition(-90 + i * 72, 74)}
                >
                  {days[i]?.label}
                </span>
              ))}
            </div>
          </div>
          <ol className={`mt-8 grid gap-3 ${anyDayLine ? "" : "grid-cols-5 lg:sr-only"}`}>
            {days.map((day) => (
              <li key={day.label} className={anyDayLine ? "" : "text-center"}>
                <span className="eyebrow block text-brass">{day.label}</span>
                {isRenderable(day.line) && (
                  <span className="mt-1 block text-small text-fog">
                    <ContentText text={day.line} />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </InView>

        <div className="col-span-4 mt-10 md:col-span-8 lg:col-span-6 lg:col-start-7 lg:row-start-2">
          {facts.length > 0 && (
            <dl className="grid grid-cols-2 border-t border-fog/30 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {facts.map((fact) => (
                <div key={fact.label} className="border-b border-fog/30 py-4 pr-4">
                  <dt className="eyebrow text-fog">{fact.label}</dt>
                  <dd className="mt-1 font-semibold text-paper">
                    <ContentText text={fact.value} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-8 serif-italic text-h4 text-paper">{challenge.closingLine}</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
            <Link href={challenge.primary.href} className={buttonClass({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}>
              {challenge.primary.label}
            </Link>
            <Link href={challenge.secondary.href} className="inline-flex min-h-12 items-center text-small font-semibold text-aqua underline-offset-[0.18em] hover:underline">
              {challenge.secondary.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
