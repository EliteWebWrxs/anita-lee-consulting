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
import { isRenderable, isSlotRenderable } from "@/lib/content/needed";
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
  const hasDayDetails = dayRows.length > 0 || isRenderable(days.logistics);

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
      <section data-tone="dark" aria-labelledby="challenge-hero" className="py-12 lg:py-16">
        <div className="wrap grid gap-10 lg:max-w-[72rem] lg:grid-cols-12 lg:items-center lg:gap-x-12">
          <div className="min-w-0 text-center lg:col-span-7 lg:text-left">
            <p className="eyebrow mx-auto max-w-[46ch] lg:mx-0">{hero.eyebrow}</p>
            <h1 id="challenge-hero" className="mx-auto mt-4 max-w-[20ch] text-h1 font-semibold text-paper lg:mx-0">
              {hero.heading}
            </h1>
            <p className="mx-auto mt-6 max-w-[52ch] text-sub text-fog lg:mx-0">{hero.subhead}</p>
            {facts.length > 0 && (
              <ul className="mt-6 flex flex-wrap justify-center gap-3 text-small font-semibold text-paper lg:justify-start">
                {facts.map((fact) => (
                  <li key={fact} className="min-w-0 border border-fog/30 px-3 py-2">
                    <ContentText text={fact} />
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6 lg:justify-start">
              <a href={hero.primary.href} className={buttonClass({ size: "lg", className: "w-full sm:w-auto" })}>
                {hero.primary.label}
              </a>
              <Link href={hero.secondary.href} className="inline-flex min-h-12 items-center justify-center text-small font-semibold text-aqua underline-offset-[0.18em] hover:underline">
                {hero.secondary.label}
              </Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-[3/2] w-full max-w-[480px] overflow-hidden border border-fog/30 lg:col-span-5 lg:aspect-[4/5]">
            <Image
              src="/images/anita-desk-mirror.jpg"
              alt={hero.imageAlt}
              fill
              sizes="(min-width: 1024px) 440px, (min-width: 768px) 480px, 100vw"
              className="object-cover object-[50%_10%] lg:object-[50%_25%]"
            />
          </div>
        </div>
      </section>

      {/* 2. Why this exists (P) */}
      <section aria-labelledby="challenge-why" className="py-12 lg:py-16">
        <div className="wrap max-w-[64rem] text-center">
          <h2 id="challenge-why" className="mx-auto max-w-[30ch] text-h3 font-semibold">{why.heading}</h2>
          <figure className="mt-6">
            <blockquote>
              <p className="mx-auto max-w-[34ch] serif-italic text-quote text-ink">“{why.quote}”</p>
            </blockquote>
            <figcaption className="mt-4 text-small font-semibold text-ink-muted">{why.attribution}</figcaption>
          </figure>
          <p className="mx-auto mt-6 max-w-[44ch] text-h4">{why.line}</p>
        </div>
      </section>

      {/* 3. Who it's for (P) */}
      <section aria-label="Who it's for" className="pb-12 lg:pb-16">
        <div className="wrap grid max-w-[64rem] gap-6 md:grid-cols-2">
          <div className="border border-line border-t-2 border-t-teal bg-white p-6 sm:p-8">
            <h2 className="text-h3 font-semibold">{forYou.heading}</h2>
            <CheckList items={forYou.items} className="mt-6" />
          </div>
          <div data-tone="mist" className="border border-line p-6 sm:p-8">
            <h2 className="text-h3 font-semibold">{notForYou.heading}</h2>
            <CheckList items={notForYou.items} mark="dash" className="mt-6" />
          </div>
        </div>
      </section>

      {/* 4. Five days */}
      <section aria-labelledby="challenge-days" className="border-t border-line py-12 lg:py-16">
        <div className="wrap max-w-[64rem]">
          <div className="mx-auto max-w-[48rem] text-center">
            <h2 id="challenge-days" className="text-h2 font-semibold">{days.heading}</h2>
            <p className="mx-auto mt-5 max-w-[62ch]">{days.intro}</p>
          </div>
          <div className={hasDayDetails ? "mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-8" : "mx-auto mt-10 max-w-[24rem]"}>
            <InView threshold={0.4} className="border border-line bg-white p-6 sm:p-8 lg:sticky lg:top-24">
              <div className="mx-auto w-full max-w-[240px]">
                <ChallengeRing size={240} />
              </div>
              <ol aria-hidden={dayRows.length > 0 || undefined} className="mt-6 flex flex-wrap justify-center gap-x-3 gap-y-2 text-small font-semibold text-teal">
                {days.rows.map((row) => <li key={row.label} className="whitespace-nowrap">{row.label}</li>)}
              </ol>
            </InView>
            {hasDayDetails && (
              <div className="min-w-0">
                {dayRows.length > 0 && (
                  <ol className="flex flex-col gap-4">
                    {dayRows.map((row) => (
                      <li key={row.label} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 border border-line bg-white p-5 sm:p-6">
                        <span className="font-serif text-h3 font-semibold whitespace-nowrap text-brass-ink">{row.label.replace("Day ", "0")}</span>
                        <div className="min-w-0">
                          {isRenderable(row.focus) && (
                            <h3 className="text-h4 font-semibold">
                              <span className="sr-only">{row.label}: </span>
                              <ContentText text={row.focus} />
                            </h3>
                          )}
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
                  <div className="mt-4 border border-line bg-notice p-5 text-small"><ContentText text={days.logistics} /></div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. Two ways to join (M) */}
      <section id="join" data-tone="mist" aria-labelledby="challenge-join" className="scroll-mt-8 py-12 lg:py-16">
        <div className="wrap max-w-[64rem]">
          <h2 id="challenge-join" className="text-center text-h2 font-semibold">
            {join.heading}
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {join.seats.map((seat) => (
              <SeatPanel key={seat.tier} seat={seat} extraRow={join.extraRow} unavailable={join.unavailable} />
            ))}
          </div>
          <p className="mx-auto mt-6 flex max-w-[60ch] items-start justify-center gap-3 text-small text-fg-muted">
            <Icon name="lock" size={20} />
            <span>{join.secure}</span>
          </p>
          <p className="mx-auto mt-3 max-w-[60ch] text-center text-small text-fg-muted">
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
      <section aria-labelledby="challenge-need" className="py-12 lg:py-16">
        <div className="wrap max-w-[64rem]">
          <div className="border border-line bg-white p-6 sm:p-8">
            <h2 id="challenge-need" className="text-center text-h3 font-semibold">
              {need.heading}
            </h2>
            <CheckList items={need.items} className="mx-auto mt-6 max-w-[60ch]" />
          </div>
        </div>
      </section>

      {/* 7. Host (P), 5/7 */}
      <section aria-labelledby="challenge-host" className="pb-12 lg:pb-16">
        <div className="wrap grid max-w-[64rem] items-center gap-8 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-12">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[288px] overflow-hidden">
            <Image src="/images/anita-speaking-qa-4x5.jpg" alt={host.imageAlt} fill sizes="288px" className="object-cover" />
          </div>
          <div className="min-w-0 text-center md:text-left">
            <h2 id="challenge-host" className="text-h2 font-semibold">
              {host.heading}
            </h2>
            <p className="mx-auto mt-4 max-w-[56ch] md:mx-0">{host.body}</p>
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
      <section aria-labelledby="challenge-faq" className="pb-12 lg:pb-16">
        <div className="wrap max-w-[56rem]">
          <h2 id="challenge-faq" className="text-center text-h2 font-semibold">
            FAQ
          </h2>
          <div className="mt-8 border border-line bg-white p-5 sm:p-8">
            <FaqList faqs={faqs} />
          </div>
        </div>
      </section>

      {/* 10. Close (D): both checkout buttons */}
      <section data-tone="dark" aria-labelledby="challenge-close" className="room">
        <div className="wrap text-center">
          <h2 id="challenge-close" className="mx-auto max-w-[22ch] text-h2 font-semibold text-paper">
            {close.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-[56ch] text-fog">{close.body}</p>
          <div className="mx-auto mt-8 grid max-w-[44rem] gap-4 sm:grid-cols-2">
            {join.seats.map((seat) => (
              <CheckoutButton key={seat.tier} offer={`challenge:${seat.tier}`} itemName={`Clinician to CEO challenge, ${seat.name}`} priceDisplay={seat.price} label={seat.button} variant={seat.tier === "vip" ? "primary" : "secondary"} errorMessage={join.unavailable} />
            ))}
          </div>
        </div>
      </section>

      {/* 11. Disclaimer (P) */}
      <section aria-label="Disclaimer" className="py-8">
        <p className="wrap max-w-[48rem] text-small text-fg-muted">{disclaimer}</p>
      </section>
    </>
  );
}

/** Equal-height GA and VIP panels, with the confirmed price and inclusions. */
function SeatPanel({ seat, extraRow, unavailable }: { seat: Seat; extraRow: string; unavailable: string }) {
  const vip = seat.tier === "vip";
  return (
    <article
      aria-labelledby={`seat-${seat.tier}`}
      data-tone={vip ? "dark" : undefined}
      className={`flex h-full min-w-0 flex-col border p-6 sm:p-8 lg:p-10 ${vip ? "border-teal-deep" : "border-line bg-white"}`}
    >
      <h3 id={`seat-${seat.tier}`} className="text-h3 font-semibold">
        {seat.name}
      </h3>
      <p className={`mt-4 font-serif text-[3rem] leading-none font-semibold tabular-nums ${vip ? "text-paper" : "text-teal"}`}>{seat.price}</p>
      <ul className="mt-6 flex flex-col gap-4 border-t border-rule pt-6 text-ui leading-relaxed">
        {seat.rows.map((row) => (
          <li key={row.label} className="flex gap-3">
            <Icon name={row.included ? "check" : "dash"} size={20} className={row.included ? (vip ? "text-aqua" : "text-teal") : "text-fg-muted"} />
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
        <p className="mt-4 text-small text-fg-muted">
          <ContentText text={seat.note} />
        </p>
      )}
      <CheckoutButton offer={`challenge:${seat.tier}`} itemName={`Clinician to CEO challenge, ${seat.name}`} priceDisplay={seat.price} label={seat.button} errorMessage={unavailable} className="mt-auto pt-8" />
    </article>
  );
}
