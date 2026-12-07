import type { Metadata } from "next";
import Image from "next/image";
import { ContentText } from "@/components/content/needed";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { RoomRows } from "@/components/page/room-rows";
import { TestimonialList } from "@/components/page/testimonial-list";
import { YouTubeFacade } from "@/components/page/youtube-facade";
import { JsonLd } from "@/components/seo/json-ld";
import { ArrowLink, buttonClass } from "@/components/ui/button";
import { isRenderable, isSlotRenderable } from "@/lib/content/needed";
import { COACH_VIDEO } from "@/lib/pages/consulting";
import { SPEAKING } from "@/lib/pages/speaking";
import { pageMetadata } from "@/lib/seo/metadata";
import { serviceGraph } from "@/lib/seo/schema";

const PATH = "/speaking";

export function generateMetadata(): Metadata {
  return pageMetadata({ ...SPEAKING.seo, path: PATH });
}

/** Speaking (docs/design-spec.md 5.6). Copy: lib/pages/speaking.ts. No Event schema until dated talks with real venues exist. */
export default function SpeakingPage() {
  const { hero, formats, talks, watch, event, inquiry, close } = SPEAKING;
  return (
    <>
      <JsonLd
        nodes={serviceGraph({
          path: PATH,
          name: SPEAKING.seo.title,
          description: SPEAKING.seo.description,
          serviceType: "Keynotes, workshops and executive sessions",
          audience: "Healthcare teams, conferences and leadership events",
        })}
      />

      {/* 1. Hero (D): P5 first on mobile (LCP) */}
      <section data-tone="dark" aria-labelledby="speaking-hero" className="room">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12 lg:items-center">
          <div className="relative col-span-4 aspect-[4/3] md:col-span-8 lg:order-2 lg:col-span-6 lg:col-start-7">
            <Image src="/images/anita-with-mic.jpg" alt={hero.imageAlt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[50%_30%]" />
          </div>
          <div className="col-span-4 mt-8 md:col-span-8 lg:order-1 lg:col-span-6 lg:mt-0">
            <p className="eyebrow">{hero.eyebrow}</p>
            <h1 id="speaking-hero" className="mt-2 max-w-[20ch] text-h1 font-semibold text-paper">
              {hero.heading}
            </h1>
            {isRenderable(hero.headingNote) && (
              <div className="mt-3">
                <ContentText text={hero.headingNote} />
              </div>
            )}
            <p className="mt-5 max-w-[54ch] text-fog">{hero.subhead}</p>
            <a href={hero.primary.href} className={buttonClass({ size: "lg", className: "mt-8 w-full sm:w-auto" })}>
              {hero.primary.label}
            </a>
            {isRenderable(hero.oneSheet) && (
              <div className="mt-4">
                <ContentText text={hero.oneSheet} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Formats (P) */}
      <section aria-labelledby="speaking-formats" className="room">
        <div className="wrap">
          <h2 id="speaking-formats" className="text-h2 font-semibold">
            {formats.heading}
          </h2>
          <dl className="mt-8 grid border-t border-line lg:grid-cols-3 lg:border-t-0">
            {formats.items.map((item, i) => (
              <div key={item.label} className={`border-b border-line py-6 lg:border-b-0 lg:py-0 ${i > 0 ? "lg:border-l lg:pl-6" : ""} ${i < 2 ? "lg:pr-6" : ""}`}>
                <dt className="text-h4 font-semibold">{item.label}</dt>
                <dd className="mt-2 max-w-[40ch]">{item.text.charAt(0).toUpperCase() + item.text.slice(1)}</dd>
              </div>
            ))}
          </dl>
          {isRenderable(formats.logistics) && (
            <div className="mt-6">
              <ContentText text={formats.logistics} />
            </div>
          )}
        </div>
      </section>

      {/* 3. Talks (P) */}
      <section aria-labelledby="speaking-talks" className="room pt-0">
        <div className="wrap">
          <h2 id="speaking-talks" className="text-h2 font-semibold">
            {talks.heading}
          </h2>
          {isRenderable(talks.note) && (
            <div className="mt-4">
              <ContentText text={talks.note} />
            </div>
          )}
          <div className="mt-8">
            <RoomRows
              rows={talks.items.map((talk) => ({
                key: talk.name,
                title: talk.name,
                tagline: talk.tagline,
                meta: [labelled("For", talk.audience), labelled("Formats", talk.formats), labelled("What the audience leaves with", talk.takeaways), labelled("Length", talk.length)],
              }))}
            />
          </div>
        </div>
      </section>

      {/* 4. See Anita speak (D) */}
      <section data-tone="dark" aria-labelledby="speaking-watch" className="room">
        <div className="wrap max-w-[64rem]">
          <h2 id="speaking-watch" className="text-h2 font-semibold text-paper">
            {watch.heading}
          </h2>
          {isRenderable(watch.note) && (
            <div className="mt-4">
              <ContentText text={watch.note} />
            </div>
          )}
          <div className="mt-8">
            <YouTubeFacade videoId={COACH_VIDEO.id} title={COACH_VIDEO.title} />
          </div>
          <p className="mt-4 text-small text-fog">{watch.caption}</p>
        </div>
      </section>

      {/* 5. From a recent event (P) */}
      <section aria-labelledby="speaking-event" className="room">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-5">
            <h2 id="speaking-event" className="text-h2 font-semibold">
              {event.heading}
            </h2>
            <TestimonialList items={[event.testimonial]} className="mt-10" />
            {isRenderable(event.pastEvents) && (
              <div className="mt-8">
                <ContentText text={event.pastEvents} />
              </div>
            )}
          </div>
          <div className="col-span-4 mt-10 flex flex-col gap-4 md:col-span-8 lg:col-span-6 lg:col-start-7 lg:mt-0">
            <div className="relative aspect-[3/2] w-full max-w-[640px]">
              <Image src="/images/brunch-audience.jpg" alt={event.audienceAlt} fill sizes="(min-width: 1440px) 640px, (min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <div className="relative aspect-[3/2] w-full max-w-[560px]">
              <Image src="/images/anita-speaking-qa.jpg" alt={event.qaAlt} fill sizes="(min-width: 1440px) 560px, (min-width: 1024px) 40vw, 100vw" className="object-cover object-[63%_37%]" />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Check availability (M) */}
      <section id="inquiry" data-tone="mist" aria-labelledby="speaking-inquiry" className="room scroll-mt-20">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-9">
            <h2 id="speaking-inquiry" className="text-h2 font-semibold">
              {inquiry.heading}
            </h2>
            <p className="mt-4 max-w-[56ch]">
              {inquiry.intro}
              {isSlotRenderable(inquiry.reply) && (
                <>
                  {" "}
                  <ContentText text={inquiry.reply} />
                </>
              )}
            </p>
          </div>
          <figure className="col-span-4 mt-8 w-[200px] md:col-span-8 lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:mt-0 lg:w-full lg:max-w-[280px]">
            <div className="relative aspect-[4/5]">
              <Image src="/images/anita-hand-mic-4x5.jpg" alt={inquiry.detailAlt} fill sizes="(min-width: 1024px) 280px, 200px" className="object-cover" />
            </div>
            <figcaption className="mt-2 text-small text-ink-muted">
              <ContentText text={inquiry.credit} />
            </figcaption>
          </figure>
          <div className="col-span-4 mt-10 md:col-span-8 lg:col-span-9 lg:row-start-2">
            <InquiryForm kind="speaking" />
          </div>
        </div>
      </section>

      {/* 7. Close (P) */}
      <section aria-labelledby="speaking-close" className="room">
        <div className="wrap">
          <h2 id="speaking-close" className="max-w-[26ch] text-h2 font-semibold">
            {close.heading}
          </h2>
          <p className="mt-4 max-w-[56ch]">
            <ContentText text={close.body} />
          </p>
          <div className="mt-6">
            <ArrowLink href={close.link.href}>{close.link.label}</ArrowLink>
          </div>
        </div>
      </section>
    </>
  );
}

/** "For: [NEEDED]" style meta lines: the whole line drops in production while the value is missing. */
function labelled(label: string, value: string): string {
  return isSlotRenderable(`${label}: ${value}`) ? `${label}: ${value}` : "";
}
