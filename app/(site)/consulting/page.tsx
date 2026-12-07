import type { Metadata } from "next";
import Image from "next/image";
import { ContentText } from "@/components/content/needed";
import { CloseRoom } from "@/components/page/close-room";
import { FaqList } from "@/components/page/faq-list";
import { RoomRows } from "@/components/page/room-rows";
import { StepLine } from "@/components/page/step-line";
import { YouTubeFacade } from "@/components/page/youtube-facade";
import { JsonLd } from "@/components/seo/json-ld";
import { ArrowLink, ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { isRenderable } from "@/lib/content/needed";
import { FOOTER_COPY } from "@/lib/content/microcopy";
import { COACH_VIDEO, CONSULTING, SHOW_ONE_HOUR_SESSIONS } from "@/lib/pages/consulting";
import { pageMetadata } from "@/lib/seo/metadata";
import { faqGraph, serviceGraph } from "@/lib/seo/schema";

const PATH = "/consulting";

export function generateMetadata(): Metadata {
  return pageMetadata({ ...CONSULTING.seo, path: PATH });
}

/** Consulting (docs/design-spec.md 5.3). Copy: lib/pages/consulting.ts. No testimonials here (4.8). */
export default function ConsultingPage() {
  const { hero, ways, boundary, sessions, video, process, faqs, close } = CONSULTING;
  return (
    <>
      <JsonLd
        nodes={[
          ...serviceGraph({ path: PATH, name: CONSULTING.seo.title, description: CONSULTING.seo.description, serviceType: "Business consulting", audience: "Clinicians and healthcare organizations" }),
          ...faqGraph(faqs),
        ]}
      />

      {/* 1. Hero (P): photo first on mobile (LCP) */}
      <section aria-labelledby="consulting-hero" className="room">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12 lg:items-center">
          <div className="relative col-span-4 aspect-[4/3] md:col-span-8 lg:order-2 lg:col-span-6 lg:col-start-7 lg:aspect-[3/2]">
            <Image
              src="/images/anita-office-journal.jpg"
              alt={hero.imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[50%_35%] lg:object-center"
            />
          </div>
          <div className="col-span-4 mt-8 md:col-span-8 lg:order-1 lg:col-span-6 lg:mt-0">
            <h1 id="consulting-hero" className="max-w-[20ch] text-h1 font-semibold">
              {hero.heading}
            </h1>
            <p className="mt-5 max-w-[52ch] text-h4">{hero.subhead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <ButtonLink href={hero.primary.href} size="lg" className="w-full sm:w-auto">
                {hero.primary.label}
              </ButtonLink>
              <ArrowLink href={hero.secondary.href}>{hero.secondary.label}</ArrowLink>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Two ways (P), 7/5 split panels */}
      <section aria-labelledby="consulting-ways" className="room pt-0">
        <div className="wrap lg:max-w-[64rem]">
          <h2 id="consulting-ways" className="text-h2 font-semibold lg:text-center">
            {ways.heading}
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <Card role="group" aria-labelledby="ways-clinicians" className="border-[1.5px] border-line bg-white lg:col-span-7">
              <CardHeader>
                <CardTitle id="ways-clinicians">{ways.clinicians.title}</CardTitle>
                <CardDescription className="max-w-[60ch]">{ways.clinicians.body}</CardDescription>
              </CardHeader>
              {isRenderable(ways.clinicians.scope) && (
                <CardContent className="text-small">
                  <ContentText text={ways.clinicians.scope} />
                </CardContent>
              )}
              <CardFooter className="pt-8">
                <ButtonLink href={ways.clinicians.cta.href} size="lg" className="w-full sm:w-auto">
                  {ways.clinicians.cta.label}
                </ButtonLink>
              </CardFooter>
            </Card>
            <Card role="group" aria-labelledby="ways-orgs" data-tone="mist" className="bg-mist lg:col-span-5">
              <CardHeader>
                <CardTitle id="ways-orgs">{ways.organizations.title}</CardTitle>
                <CardDescription>{ways.organizations.body}</CardDescription>
              </CardHeader>
              <CardContent className="mt-6">
                <dl className="flex flex-col gap-4">
                  {ways.organizations.services.map((service) => (
                    <div key={service.label}>
                      <dt className="inline font-semibold">{service.label}:</dt> <dd className="inline">{service.text}</dd>
                    </div>
                  ))}
                </dl>
                {isRenderable(ways.organizations.scope) && (
                  <div className="mt-4 text-small">
                    <ContentText text={ways.organizations.scope} />
                  </div>
                )}
              </CardContent>
              <CardFooter className="pt-8">
                <ButtonLink href={ways.organizations.cta.href} variant="secondary" size="lg" className="w-full sm:w-auto">
                  {ways.organizations.cta.label}
                </ButtonLink>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* 3. Boundary (P) */}
      <section aria-labelledby="consulting-boundary" className="room pt-0">
        <div className="wrap lg:max-w-[48rem]">
          <div className="max-w-[680px] border-l-[3px] border-brass-ink pl-6">
            <h2 id="consulting-boundary" className="text-h3 font-semibold">
              {boundary.heading}
            </h2>
            <p className="mt-4">{boundary.body}</p>
          </div>
        </div>
      </section>

      {/* 4. One-hour sessions (P), only when confirmed (README #30) */}
      {SHOW_ONE_HOUR_SESSIONS && (
        <section aria-labelledby="consulting-sessions" className="room pt-0">
          <div className="wrap lg:max-w-[64rem]">
            <h2 id="consulting-sessions" className="text-h2 font-semibold lg:text-center">
              {sessions.heading}
            </h2>
            <div className="mt-10">
              <RoomRows
                rows={sessions.items.map((session) => ({
                  key: session.name,
                  title: session.name,
                  tagline: session.tagline,
                  body: [session.body],
                  meta: [session.scope],
                  children: (
                    <>
                      <ButtonLink href="/book" variant="secondary">
                        {sessions.cta}
                      </ButtonLink>
                      {isRenderable(sessions.ctaNote) && (
                        <div className="mt-3">
                          <ContentText text={sessions.ctaNote} />
                        </div>
                      )}
                    </>
                  ),
                }))}
              />
            </div>
          </div>
        </section>
      )}

      {/* 5. Video (D) */}
      <section data-tone="dark" aria-labelledby="consulting-video" className="room">
        <div className="wrap max-w-[64rem]">
          <h2 id="consulting-video" className="text-h2 font-semibold text-paper lg:text-center">
            {video.heading}
          </h2>
          <div className="mt-10">
            <YouTubeFacade videoId={COACH_VIDEO.id} title={COACH_VIDEO.title} thumbnailSrc="/images/videos/orfeP9LEQv4.jpg" />
          </div>
          <p className="mt-4">
            <ArrowLink external href={`https://www.youtube.com/watch?v=${COACH_VIDEO.id}`}>
              {video.caption}
              <span className="sr-only"> {FOOTER_COPY.youtubeSuffix}</span>
            </ArrowLink>
          </p>
        </div>
      </section>

      {/* 6. How it starts (M) */}
      <section data-tone="mist" aria-labelledby="consulting-process" className="room">
        <div className="wrap lg:max-w-[64rem]">
          <h2 id="consulting-process" className="text-h2 font-semibold lg:text-center">
            {process.heading}
          </h2>
          <StepLine steps={process.steps} className="mt-10" />
        </div>
      </section>

      {/* 7. FAQ (P) */}
      <section aria-labelledby="consulting-faq" className="room">
        <div className="wrap max-w-[56rem]">
          <h2 id="consulting-faq" className="text-h2 font-semibold lg:text-center">
            FAQ
          </h2>
          <div className="mt-8">
            <FaqList faqs={faqs} />
          </div>
        </div>
      </section>

      {/* 8. Close (D) */}
      <CloseRoom id="consulting-close" heading={close.heading}>
        <ButtonLink href={close.cta.href} size="lg" className="w-full sm:w-auto">
          {close.cta.label}
        </ButtonLink>
      </CloseRoom>
    </>
  );
}
