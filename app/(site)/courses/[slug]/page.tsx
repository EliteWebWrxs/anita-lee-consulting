import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CheckoutButton } from "@/components/commerce/checkout-button";
import { StickyBuyBar } from "@/components/commerce/sticky-buy-bar";
import { ContentText } from "@/components/content/needed";
import { RichText } from "@/components/content/rich-text";
import { SanityImage } from "@/components/content/sanity-image";
import { CheckList } from "@/components/page/check-list";
import { FaqList, type Faq } from "@/components/page/faq-list";
import { TrackViewItem } from "@/components/analytics/track-view-item";
import { offerItem } from "@/lib/analytics/events";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ArrowLink, ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { isRenderable } from "@/lib/content/needed";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSE_SALES_QUERY } from "@/lib/courses/queries";
import type { CourseSalesPage as Course } from "@/lib/courses/types";
import { COURSE_TEMPLATE as T } from "@/lib/pages/courses";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";
import { courseGraph, faqGraph, priceValue } from "@/lib/seo/schema";

/**
 * Course sales page (docs/design-spec.md 5.5). Reads ONLY the allow-listed
 * public fields (PUBLIC_COURSE_SALES_QUERY): sales copy and the outline of
 * module and lesson titles. Never lesson body, video or downloads. No
 * testimonials, income, results or CE claims.
 */
const getCourse = cache((slug: string) => fetchCourses<Course>(PUBLIC_COURSE_SALES_QUERY, { slug }));

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) return { title: "Course" };
  return pageMetadata({
    title: `${course.title ?? "Course"}: Course for Clinicians`,
    description: course.summary,
    path: routes.course(slug),
    seo: course.seo,
  });
}

export default async function CourseSalesPage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  const name = course.title ?? slug;
  const path = routes.course(slug);
  const open = course.status === "open";
  const enrollLabel = T.enroll(course.priceDisplay);
  const price = priceValue(course.priceDisplay);
  const faqs: Faq[] = [
    ...T.standardFaqs,
    ...(course.salesFaqs ?? []).filter((f) => f.question && f.answer).map((f) => ({ question: f.question!, answer: f.answer! })),
  ];
  const lessonCount = (course.modules ?? []).reduce((n, m) => n + (m.lessons?.length ?? 0), 0);

  const buy = (id: string, variant: "primary" | "secondary" = "primary") =>
    open ? (
      <div id={id}>
        <CheckoutButton offer={`course:${slug}`} itemName={name} priceDisplay={course.priceDisplay} label={enrollLabel} variant={variant} />
      </div>
    ) : (
      <div id={id}>
        <p className="text-small">{T.closed.body}</p>
        <ButtonLink href="/resources/clinician-to-ceo-startup-checklist" variant={variant} size="lg" className="mt-4 w-full">
          {T.closed.button}
        </ButtonLink>
      </div>
    );

  return (
    <>
      <TrackViewItem items={[offerItem(`course:${slug}`, name, course.priceDisplay)]} />
      <JsonLd
        nodes={[
          ...courseGraph({
            path,
            name,
            description: course.summary ?? undefined,
            offer: price ? { price, currency: "USD", url: path } : undefined,
          }),
          ...faqGraph(faqs),
        ]}
      />

      {/* 1. Hero (P) with the price panel (sticky on desktop until the outline) */}
      <section aria-labelledby="course-hero" className="room">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <Breadcrumbs
              trail={[
                { name: "Home", path: "/" },
                { name: "Courses", path: routes.coursesIndex() },
                { name, path },
              ]}
            />
            <p className="eyebrow mt-6">{T.eyebrow}</p>
            <h1 id="course-hero" className="mt-2 max-w-[22ch] text-h1 font-semibold">
              {course.headline ?? name}
            </h1>
            {course.subheadline && <p className="mt-5 max-w-[56ch] text-h4">{course.subheadline}</p>}
            <p className="mt-4">
              <a href="#outline" className="inline-link font-semibold">
                {T.seeInside}
              </a>
            </p>
            {course.image && (
              <div className="mt-8 max-w-[560px]">
                <SanityImage image={course.image} priority sizes="(min-width: 1024px) 560px, 100vw" />
              </div>
            )}
          </div>
          <aside aria-label="Price" className="col-span-4 mt-10 md:col-span-6 lg:col-span-5 lg:col-start-8 lg:mt-0">
            <div className="border-[1.5px] border-line bg-paper p-6 md:p-8 lg:sticky lg:top-24">
              <p className="font-semibold">{name}</p>
              <p className="mt-2 font-serif text-number font-semibold">
                {course.priceDisplay ?? <ContentText text={T.priceNeeded} />}
              </p>
              {lessonCount > 0 && (
                <p className="mt-2 text-small text-ink-muted">
                  {course.modules?.length} modules · {lessonCount} lessons
                </p>
              )}
              <div className="mt-6">{buy("buy-hero")}</div>
              {open && (
                <p className="mt-4 flex gap-2 text-small">
                  <Icon name="lock" size={16} className="mt-1" />
                  <span>{T.secure}</span>
                </p>
              )}
              <p className="mt-4 text-small">
                <Link href={T.already.href(slug)} className="inline-link">
                  {T.already.label}
                </Link>
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* 2. The problem (Sanity sales body) */}
      <section aria-label="Why this course" className="pb-[var(--section-y)]">
        <div className="wrap max-w-[680px] prose-links">
          {course.salesBody ? <RichText value={course.salesBody} /> : <ContentText text="[NEEDED: the one problem this course solves, and 2 to 3 short paragraphs, in Sanity]" />}
        </div>
      </section>

      {/* Outcomes */}
      <section data-tone="mist" aria-labelledby="course-outcomes" className="room">
        <div className="wrap lg:max-w-[48rem]">
          <h2 id="course-outcomes" className="text-h2 font-semibold lg:text-center">
            {T.outcomesHeading}
          </h2>
          <CheckList items={course.outcomes?.length ? course.outcomes : ["[NEEDED: 3 outcomes in Sanity, written as verbs]"]} className="mt-8 max-w-[60ch] lg:mx-auto" />
        </div>
      </section>

      {/* 3. What's inside: public outline only */}
      <section id="outline" aria-labelledby="course-outline" className="room scroll-mt-20">
        <div className="wrap max-w-[56rem]">
          <h2 id="course-outline" className="text-h2 font-semibold lg:text-center">
            {T.outlineHeading}
          </h2>
          {course.modules?.length ? (
            <div className="mt-8 border-t border-line">
              {course.modules.map((m, i) => (
                <details key={m._id} className="group border-b border-line">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-h4 font-semibold group-open:text-teal [&::-webkit-details-marker]:hidden">
                    <span>
                      <span className="mr-3 font-serif text-brass-ink">{String(i + 1).padStart(2, "0")}</span>
                      {m.title}
                    </span>
                    <Icon name="plus" className="transition-transform duration-200 ease-standard group-open:rotate-45 motion-reduce:transition-none" />
                  </summary>
                  <div className="pb-6">
                    {m.summary && <p className="max-w-[60ch]">{m.summary}</p>}
                    <ol className="mt-3 flex flex-col gap-2">
                      {(m.lessons ?? []).map((lesson) => (
                        <li key={lesson._id} className="flex gap-3">
                          <Icon name="play" size={16} className="mt-1 text-teal" />
                          <span>{lesson.title}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <ContentText text="[NEEDED: modules and lesson titles in Sanity]" />
            </div>
          )}
          <h3 className="mt-12 text-h3 font-semibold">{"How you'll learn"}</h3>
          <CheckList items={T.howYoullLearn} className="mt-6" />
        </div>
      </section>

      {/* 4. Who it's for / not for */}
      <section aria-label="Who it's for" className="room border-t border-line">
        <div className="wrap lg:max-w-[64rem] grid gap-12 md:grid-cols-2 md:gap-6">
          <div>
            <h2 className="text-h3 font-semibold">{T.forHeading}</h2>
            <CheckList items={course.audience?.length ? course.audience : ["[NEEDED: who it's for, in Sanity]"]} className="mt-6" />
          </div>
          <div>
            <h2 className="text-h3 font-semibold">{T.notForHeading}</h2>
            <CheckList items={[...(course.notFor ?? []), T.notForStandard]} mark="dash" className="mt-6" />
          </div>
        </div>
      </section>

      {/* 5. Instructor (P3) */}
      <section aria-labelledby="course-teacher" className="room pt-0">
        <div className="wrap lg:max-w-[64rem] flex flex-col gap-8 md:flex-row md:items-center">
          <div className="relative aspect-[4/5] w-full max-w-[280px] shrink-0">
            <Image src="/images/anita-doorway.jpg" alt={T.teacher.imageAlt} fill sizes="280px" className="object-cover object-[50%_20%]" />
          </div>
          <div>
            <h2 id="course-teacher" className="text-h2 font-semibold">
              {T.teacher.heading}
            </h2>
            <p className="mt-4 max-w-[56ch]">{T.teacher.body}</p>
            {isRenderable(T.teacher.credentials) && (
              <div className="mt-4">
                <ContentText text={T.teacher.credentials} />
              </div>
            )}
            <div className="mt-6">
              <ArrowLink href={T.teacher.link.href}>{T.teacher.link.label}</ArrowLink>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section aria-labelledby="course-faq" className="room pt-0">
        <div className="wrap max-w-[56rem]">
          <h2 id="course-faq" className="text-h2 font-semibold lg:text-center">
            FAQ
          </h2>
          <div className="mt-8">
            <FaqList faqs={faqs} />
          </div>
          {/* 7. Refund line */}
          <p className="mt-8 text-small">
            {isRenderable(T.refund) && (
              <>
                <ContentText text={T.refund} />{" "}
              </>
            )}
            <Link href="/refund-policy" className="inline-link">
              Refund policy
            </Link>
          </p>
          {/* 8. Disclaimer */}
          <p className="mt-4 max-w-[680px] text-small">{T.disclaimer}</p>
        </div>
      </section>

      {/* 9. Final CTA (D) */}
      <section data-tone="dark" aria-labelledby="course-close" className="room">
        <div className="wrap text-center">
          <h2 id="course-close" className="mx-auto max-w-[24ch] text-h2 font-semibold text-paper">
            {isRenderable(T.closeHeading) ? <ContentText text={T.closeHeading} /> : T.priceHeading(name)}
          </h2>
          <div className="mx-auto mt-8 flex max-w-[40rem] flex-col items-center gap-4 sm:flex-row sm:justify-center sm:items-center">
            <div className="w-full sm:flex-1">{buy("buy-final")}</div>
            <ArrowLink href={T.closeSecondary.href} className="min-h-14">
              {T.closeSecondary.label}
            </ArrowLink>
          </div>
        </div>
      </section>

      {open && (
        <StickyBuyBar name={name}>
          <CheckoutButton offer={`course:${slug}`} itemName={name} priceDisplay={course.priceDisplay} label={enrollLabel} />
        </StickyBuyBar>
      )}
    </>
  );
}
