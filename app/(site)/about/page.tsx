import type { Metadata } from "next";
import Image from "next/image";
import { ContentText } from "@/components/content/needed";
import { CloseRoom } from "@/components/page/close-room";
import { FactList } from "@/components/page/fact-list";
import { TestimonialList } from "@/components/page/testimonial-list";
import { Seal } from "@/components/rings/seal";
import { JsonLd } from "@/components/seo/json-ld";
import { liveSameAs } from "@/components/seo/site-json-ld";
import { ArrowLink, ButtonLink } from "@/components/ui/button";
import { fetchPublic } from "@/lib/content/fetch";
import { isRenderable } from "@/lib/content/needed";
import { SITE_SETTINGS_QUERY } from "@/lib/content/queries";
import type { SiteSettings } from "@/lib/content/types";
import { ABOUT } from "@/lib/pages/about";
import { pageMetadata } from "@/lib/seo/metadata";
import { aboutGraph } from "@/lib/seo/schema";

const PATH = "/about";

export function generateMetadata(): Metadata {
  return pageMetadata({ ...ABOUT.seo, path: PATH });
}

/** About (docs/design-spec.md 5.2). Copy: lib/pages/about.ts. */
export default async function AboutPage() {
  const settings = await fetchPublic<SiteSettings>(SITE_SETTINGS_QUERY);
  const { hero, facts, why, seal, how, book, inPerson, close } = ABOUT;
  // Until Anita defines the arcs, production shows the labels as one line (5.2 §4).
  const showArcs = seal.arcs.some((arc) => isRenderable(arc.meaning));

  return (
    <>
      <JsonLd
        nodes={aboutGraph({
          path: PATH,
          name: ABOUT.seo.title,
          description: ABOUT.seo.description,
          jobTitle: ABOUT.jobTitle,
          image: "/images/anita-doorway.jpg",
          sameAs: liveSameAs(settings),
        })}
      />

      {/* 1. Hero (P) */}
      <section aria-labelledby="about-hero" className="room overflow-x-clip">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12 lg:items-center">
          <div className="col-span-4 md:col-span-8 lg:col-span-6">
            <p className="eyebrow">{hero.eyebrow}</p>
            <h1 id="about-hero" className="mt-2 max-w-[20ch] text-h1 font-semibold">
              {hero.heading}
            </h1>
            {hero.body.map((p) => (
              <p key={p} className="mt-5 max-w-[56ch]">
                {p}
              </p>
            ))}
          </div>
          <div className="relative col-span-4 mt-10 w-full max-w-[360px] md:col-span-5 lg:col-span-4 lg:col-start-9 lg:mt-0 lg:justify-self-end">
            <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute -bottom-[12%] -left-[18%] w-[70%] overflow-visible">
              <circle cx="50" cy="50" r="49" fill="none" stroke="var(--color-brass)" strokeWidth="1.5px" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="relative aspect-[4/5]">
              <Image
                src="/images/anita-doorway.jpg"
                alt={hero.imageAlt}
                fill
                sizes="360px"
                className="object-cover object-[50%_20%]"
                // P3 is the LCP only at lg (the H1 is on mobile); a small image either way.
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Fact block (M) */}
      <section data-tone="mist" aria-labelledby="about-facts" className="room">
        <div className="wrap lg:max-w-[64rem]">
          <h2 id="about-facts" className="sr-only">
            Facts about Anita Lee
          </h2>
          <FactList facts={facts} />
        </div>
      </section>

      {/* 3. Clinical expertise (P) */}
      <section aria-labelledby="about-why" className="room">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-6">
            <h2 id="about-why" className="text-h2 font-semibold">
              {why.heading}
            </h2>
            <blockquote className="mt-8">
              <p className="max-w-[26ch] serif-italic text-quote text-ink">“{why.quote}”</p>
            </blockquote>
            <div className="relative mt-8 aspect-[4/5] w-full max-w-[420px] lg:hidden">
              <Image src="/images/anita-red-dress-office-4x5.jpg" alt={why.imageAlt} fill sizes="(min-width: 768px) 420px, 100vw" className="object-cover" />
            </div>
            <p className="mt-8 max-w-[60ch]">{why.body}</p>
            {isRenderable(why.story) && (
              <div className="mt-6 max-w-[60ch]">
                <ContentText text={why.story} />
              </div>
            )}
          </div>
          <div className="relative col-span-5 col-start-8 hidden aspect-[2/3] lg:block">
            <Image src="/images/anita-red-dress-2x3.jpg" alt={why.imageAlt} fill sizes="(min-width: 1440px) 520px, 38vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* 4. What the seal means (D) */}
      <section data-tone="dark" aria-labelledby="about-seal" className="room">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12 lg:items-center">
          <div className="col-span-4 md:col-span-3 lg:col-span-4">
            <Seal size={160} onDark />
          </div>
          <div className="col-span-4 mt-8 md:col-span-5 md:mt-0 lg:col-span-7 lg:col-start-6">
            <h2 id="about-seal" className="text-h2 font-semibold text-paper">
              {seal.heading}
            </h2>
            <p className="mt-4 max-w-[52ch] text-fog">{seal.body}</p>
            {showArcs ? (
              <dl className="mt-8 flex flex-col gap-4">
                {seal.arcs.map((arc) => (
                  <div key={arc.name}>
                    <dt className="arc-label text-brass">{arc.name}</dt>
                    <dd className="mt-1 text-fog">
                      <ContentText text={arc.meaning} />
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="arc-label mt-8 text-brass">{seal.arcs.map((arc) => arc.name).join(" · ")}</p>
            )}
            <p className="mt-8 serif-italic text-h4 text-paper">{seal.line}</p>
          </div>
        </div>
      </section>

      {/* 5. How she works (P) */}
      <section aria-labelledby="about-how" className="room">
        <div className="wrap lg:max-w-[48rem]">
          <h2 id="about-how" className="text-h2 font-semibold lg:text-center">
            {how.heading}
          </h2>
          <p className="mt-4 max-w-[62ch] lg:mx-auto">{how.body}</p>
          <ul className="mt-8 flex flex-col gap-2 font-semibold md:flex-row md:flex-wrap md:gap-x-0 lg:flex-col lg:items-center lg:gap-3">
            {how.values.map((value, i) => (
              <li key={value} className="flex items-center">
                {i > 0 && (
                  <span aria-hidden="true" className="mx-4 hidden h-1.5 w-1.5 rounded-full bg-brass md:inline-block lg:hidden" />
                )}
                {value}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. The book (P) */}
      <section aria-labelledby="about-book" className="room pt-0">
        <div className="wrap grid grid-cols-4 gap-x-4 border-t border-line pt-[var(--section-y)] md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
          <div className="col-span-4 md:col-span-3 lg:col-span-3">
            <div className="w-[200px]">
              <Image src="/images/grieving-with-grace-cover.jpg" alt={book.coverAlt} width={800} height={1050} sizes="200px" className="block h-auto w-full" />
            </div>
          </div>
          <div className="col-span-4 mt-8 md:col-span-5 md:mt-0 lg:col-span-8 lg:col-start-5">
            <h2 id="about-book" className="text-h2 font-semibold">
              <em>{book.title}</em>
            </h2>
            <p className="mt-4 max-w-[62ch]">{book.body}</p>
            <TestimonialList items={book.testimonials} className="mt-10" />
            {isRenderable(book.link) && (
              <div className="mt-8">
                <ContentText text={book.link} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. In person (P) */}
      <section aria-labelledby="about-in-person" className="room pt-0">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12 lg:items-center">
          <div className="col-span-4 md:col-span-8 lg:col-span-5">
            <h2 id="about-in-person" className="text-h2 font-semibold">
              {inPerson.heading}
            </h2>
            <p className="mt-4 max-w-[52ch]">{inPerson.body}</p>
            {isRenderable(inPerson.brunchNote) && (
              <div className="mt-4">
                <ContentText text={inPerson.brunchNote} />
              </div>
            )}
            <TestimonialList items={[inPerson.testimonial]} className="mt-10" />
          </div>
          <div className="relative col-span-4 mt-10 aspect-[3/2] w-full max-w-[640px] md:col-span-8 lg:col-span-6 lg:col-start-7 lg:mt-0">
            <Image src="/images/brunch-audience.jpg" alt={inPerson.imageAlt} fill sizes="(min-width: 1440px) 640px, (min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* 8. Close (D) */}
      <CloseRoom id="about-close" heading={close.heading} body={close.body}>
        <ButtonLink href={close.primary.href} size="lg" className="w-full sm:w-auto">
          {close.primary.label}
        </ButtonLink>
        <ButtonLink href={close.secondary.href} variant="secondary" size="lg" className="w-full sm:w-auto">
          {close.secondary.label}
        </ButtonLink>
        <ArrowLink href={close.link.href}>{close.link.label}</ArrowLink>
      </CloseRoom>
    </>
  );
}
