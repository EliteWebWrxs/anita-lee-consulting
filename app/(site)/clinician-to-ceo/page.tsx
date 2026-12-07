import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckoutButton } from "@/components/commerce/checkout-button";
import { ContentText } from "@/components/content/needed";
import { CheckList } from "@/components/page/check-list";
import { FaqList } from "@/components/page/faq-list";
import { ChallengeRing } from "@/components/rings/challenge-ring";
import { InView } from "@/components/rings/in-view";
import { TrackViewItem } from "@/components/analytics/track-view-item";
import { JsonLd } from "@/components/seo/json-ld";
import { ArrowLink, buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { offerItem } from "@/lib/analytics/events";
import { hasText, isRenderable, isSlotRenderable } from "@/lib/content/needed";
import { CHALLENGE, type Seat } from "@/lib/pages/challenge";
import { pageMetadata } from "@/lib/seo/metadata";
import { faqGraph, offerServiceGraph } from "@/lib/seo/schema";

const PATH = "/clinician-to-ceo";

export function generateMetadata(): Metadata {
  return pageMetadata({ ...CHALLENGE.seo, path: PATH });
}

/**
 * Clinician to CEO (docs/design-spec.md 5.4). Copy: lib/pages/challenge.ts.
 * No popup (the page has its own layout flag), no proof section until real
 * participant feedback exists, no Event schema until dates exist.
 */
export default function ChallengePage() {
  const { hero, why, forYou, notForYou, days, join, need, host, faqs, close, disclaimer } = CHALLENGE;
  const facts = hero.facts.filter((fact) => isRenderable(fact));
  const dayRows = days.rows.filter((row) => isRenderable(row.focus) || isRenderable(row.takeaway));
  const anyDayText = days.rows.some((row) => hasText(row.focus) || hasText(row.takeaway));

  return (
    <>
      <TrackViewItem items={join.seats.map((seat) => offerItem(`challenge:${seat.tier}`, `Clinician to CEO challenge, ${seat.name}`, seat.price))} />
      <JsonLd
        nodes={[
          ...offerServiceGraph({
            path: PATH,
            name: CHALLENGE.seo.title,
            description: CHALLENGE.seo.description,
            serviceType: "Business education challenge",
            offers: join.seats.map((seat) => ({ name: seat.name, price: seat.price.replace("$", ""), currency: "USD" as const, url: `${PATH}#join` })),
          }),
          ...faqGraph(faqs),
        ]}
      />

      {/* 1. Hero (D): the H1 is the mobile LCP */}
      <section data-tone="dark" aria-labelledby="challenge-hero" className="room">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12 lg:items-center">
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <p className="eyebrow max-w-[36ch]">{hero.eyebrow}</p>
            <h1 id="challenge-hero" className="mt-3 max-w-[20ch] text-hero font-semibold text-paper">
              {hero.heading}
            </h1>
            <p className="mt-5 max-w-[52ch] text-h4 text-fog">{hero.subhead}</p>
            {facts.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-fog/30 pt-4 font-semibold text-paper">
                {facts.map((fact) => (
                  <li key={fact}>
                    <ContentText text={fact} />
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <a href={hero.primary.href} className={buttonClass({ size: "lg", className: "w-full sm:w-auto" })}>
                {hero.primary.label}
              </a>
              <Link href={hero.secondary.href} className="inline-flex min-h-12 items-center font-semibold text-aqua underline-offset-[0.18em] hover:underline">
                {hero.secondary.label}
              </Link>
            </div>
          </div>
          <div className="relative col-span-4 mt-10 aspect-[3/2] md:col-span-8 lg:col-span-5 lg:col-start-8 lg:mt-0 lg:aspect-[4/5]">
            <Image
              src="/images/anita-desk-mirror.jpg"
              alt={hero.imageAlt}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover object-[50%_10%] lg:object-[50%_25%]"
            />
          </div>
        </div>
      </section>

      {/* 2. Why this exists (P) */}
      <section aria-labelledby="challenge-why" className="room">
        <div className="wrap">
          <h2 id="challenge-why" className="text-h2 font-semibold">
            {why.heading}
          </h2>
          <figure className="mt-8">
            <blockquote>
              <p className="max-w-[34ch] serif-italic text-quote text-ink">“{why.quote}”</p>
            </blockquote>
            <figcaption className="mt-4 text-small font-semibold text-ink-muted">{why.attribution}</figcaption>
          </figure>
          <p className="mt-8 max-w-[44ch] text-h4">{why.line}</p>
        </div>
      </section>

      {/* 3. Who it's for (P) */}
      <section aria-label="Who it's for" className="room pt-0">
        <div className="wrap grid gap-12 md:grid-cols-2 md:gap-6">
          <div>
            <h2 className="text-h3 font-semibold">{forYou.heading}</h2>
            <CheckList items={forYou.items} className="mt-6" />
          </div>
          <div>
            <h2 className="text-h3 font-semibold">{notForYou.heading}</h2>
            <CheckList items={notForYou.items} mark="dash" className="mt-6" />
          </div>
        </div>
      </section>

      {/* 4. Five days (P) */}
      <section aria-labelledby="challenge-days" className="room border-t border-line">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-12">
            <h2 id="challenge-days" className="text-h2 font-semibold">
              {days.heading}
            </h2>
            <p className="mt-4 max-w-[62ch]">{days.intro}</p>
          </div>
          <InView threshold={0.4} className="col-span-4 mt-10 md:col-span-8 lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <div className="mx-auto w-[200px] lg:mx-0 lg:w-[240px]">
                <ChallengeRing size={240} />
              </div>
              {!anyDayText && (
                <ol className="mt-6 grid grid-cols-5 text-center">
                  {days.rows.map((row) => (
                    <li key={row.label} className="eyebrow">
                      {row.label}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </InView>
          <div className="col-span-4 mt-10 md:col-span-8 lg:col-span-7 lg:col-start-6">
            {dayRows.length > 0 && (
              <ol className="border-t border-line">
                {dayRows.map((row) => (
                  <li key={row.label} className="grid gap-2 border-b border-line py-6 sm:grid-cols-[6rem_1fr]">
                    <span className="font-serif text-h3 font-semibold text-brass-ink">{row.label.replace("Day ", "0")}</span>
                    <div>
                      <h3 className="text-h4 font-semibold">
                        <span className="sr-only">{row.label}: </span>
                        <ContentText text={row.focus} />
                      </h3>
                      {isRenderable(row.takeaway) && (
                        <p className="mt-2 text-small">
                          <span className="font-semibold">{"What you'll leave with: "}</span>
                          <ContentText text={row.takeaway} />
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {isRenderable(days.logistics) && (
              <div className="mt-6">
                <ContentText text={days.logistics} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. Two ways to join (M) */}
      <section id="join" data-tone="mist" aria-labelledby="challenge-join" className="room scroll-mt-20">
        <div className="wrap">
          <h2 id="challenge-join" className="text-h2 font-semibold">
            {join.heading}
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {join.seats.map((seat) => (
              <SeatPanel key={seat.tier} seat={seat} extraRow={join.extraRow} unavailable={join.unavailable} />
            ))}
          </div>
          <p className="mt-8 flex max-w-[60ch] gap-3 text-small">
            <Icon name="lock" size={20} />
            <span>{join.secure}</span>
          </p>
          <p className="mt-3 max-w-[60ch] text-small">
            {isRenderable(join.refund) && (
              <>
                <ContentText text={join.refund} />{" "}
              </>
            )}
            <Link href="/refund-policy" className="inline-link">
              Refund policy
            </Link>
          </p>
        </div>
      </section>

      {/* 6. What you'll need (P) */}
      <section aria-labelledby="challenge-need" className="room">
        <div className="wrap">
          <h2 id="challenge-need" className="text-h3 font-semibold">
            {need.heading}
          </h2>
          <CheckList items={need.items} className="mt-6 max-w-[60ch]" />
        </div>
      </section>

      {/* 7. Host (P), 5/7 */}
      <section aria-labelledby="challenge-host" className="room pt-0">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12 lg:items-center">
          <div className="relative col-span-4 aspect-[4/5] w-full max-w-[320px] md:col-span-3 lg:col-span-5">
            <Image src="/images/anita-speaking-qa.jpg" alt={host.imageAlt} fill sizes="320px" className="object-cover object-[63%_40%]" />
          </div>
          <div className="col-span-4 mt-8 md:col-span-5 md:mt-0 lg:col-span-7">
            <h2 id="challenge-host" className="text-h2 font-semibold">
              {host.heading}
            </h2>
            <p className="mt-4 max-w-[56ch]">{host.body}</p>
            {isRenderable(host.credentials) && (
              <div className="mt-4">
                <ContentText text={host.credentials} />
              </div>
            )}
            <div className="mt-6">
              <ArrowLink href={host.link.href}>{host.link.label}</ArrowLink>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FAQ (P) */}
      <section aria-labelledby="challenge-faq" className="room pt-0">
        <div className="wrap max-w-[56rem]">
          <h2 id="challenge-faq" className="text-h2 font-semibold">
            FAQ
          </h2>
          <div className="mt-8">
            <FaqList faqs={faqs} />
          </div>
        </div>
      </section>

      {/* 10. Close (D): both checkout buttons */}
      <section data-tone="dark" aria-labelledby="challenge-close" className="room">
        <div className="wrap">
          <h2 id="challenge-close" className="max-w-[22ch] text-h2 font-semibold text-paper">
            {close.heading}
          </h2>
          <p className="mt-4 max-w-[56ch] text-fog">{close.body}</p>
          <div className="mt-8 grid max-w-[44rem] gap-4 sm:grid-cols-2">
            {join.seats.map((seat) => (
              <CheckoutButton key={seat.tier} offer={`challenge:${seat.tier}`} itemName={`Clinician to CEO challenge, ${seat.name}`} priceDisplay={seat.price} label={seat.button} variant={seat.tier === "vip" ? "primary" : "secondary"} errorMessage={join.unavailable} />
            ))}
          </div>
        </div>
      </section>

      {/* 11. Disclaimer (P) */}
      <section aria-label="Disclaimer" className="py-12">
        <p className="wrap max-w-[680px] text-small">{disclaimer}</p>
      </section>
    </>
  );
}

/** GA (paper, bordered) and VIP (deep teal) at equal width: two honest options, no "most popular" badge (4.13). */
function SeatPanel({ seat, extraRow, unavailable }: { seat: Seat; extraRow: string; unavailable: string }) {
  const vip = seat.tier === "vip";
  return (
    <article
      aria-labelledby={`seat-${seat.tier}`}
      data-tone={vip ? "dark" : "paper"}
      className={`flex flex-col p-6 md:p-10 ${vip ? "" : "border-[1.5px] border-ink-muted"}`}
    >
      <h3 id={`seat-${seat.tier}`} className="eyebrow font-sans">
        {seat.name}
      </h3>
      <p className={`mt-2 font-serif text-number font-semibold ${vip ? "text-paper" : "text-ink"}`}>{seat.price}</p>
      <ul className="mt-6 flex flex-col gap-3 border-t border-[var(--tone-line)] pt-6">
        {seat.rows.map((row) => (
          <li key={row.label} className="flex gap-3">
            <Icon name={row.included ? "check" : "dash"} size={24} className={row.included ? (vip ? "text-aqua" : "text-teal") : "text-fg-muted"} />
            <span>
              {row.label}
              {row.included === false && <span className="text-fg-muted">: not included</span>}
            </span>
          </li>
        ))}
        {isRenderable(extraRow) && (
          <li>
            <ContentText text={extraRow} />
          </li>
        )}
      </ul>
      {seat.note && isSlotRenderable(seat.note) && (
        <p className="mt-4 text-small">
          <ContentText text={seat.note} />
        </p>
      )}
      <CheckoutButton offer={`challenge:${seat.tier}`} itemName={`Clinician to CEO challenge, ${seat.name}`} priceDisplay={seat.price} label={seat.button} errorMessage={unavailable} className="mt-auto pt-8" />
    </article>
  );
}
