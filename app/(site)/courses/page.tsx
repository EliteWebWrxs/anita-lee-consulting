import type { Metadata } from "next";
import Link from "next/link";
import { ContentText } from "@/components/content/needed";
import { SanityImage } from "@/components/content/sanity-image";
import { Seal } from "@/components/rings/seal";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { isSlotRenderable } from "@/lib/content/needed";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSE_CATALOG_QUERY } from "@/lib/courses/queries";
import type { CourseCard } from "@/lib/courses/types";
import { COURSES_INDEX } from "@/lib/pages/courses";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";
import { collectionGraph } from "@/lib/seo/schema";

const PATH = routes.coursesIndex();

export function generateMetadata(): Metadata {
  return pageMetadata({ ...COURSES_INDEX.seo, path: PATH });
}

/** Courses catalog (docs/design-spec.md 5.5). Courses from Sanity; empty state until one is published. */
export default async function CoursesPage() {
  const courses = (await fetchCourses<CourseCard[]>(PUBLIC_COURSE_CATALOG_QUERY)) ?? [];
  const { hero, card, empty, notSure, footerNote } = COURSES_INDEX;

  return (
    <>
      <JsonLd
        nodes={collectionGraph(
          { path: PATH, name: COURSES_INDEX.seo.title, description: COURSES_INDEX.seo.description },
          courses.map((course) => ({ name: course.title ?? course.slug, path: routes.course(course.slug) })),
        )}
      />
      <section data-tone="dark" aria-labelledby="courses-hero" className="room pb-24 lg:pb-32">
        <div className="wrap max-w-[64rem] text-center">
          <h1 id="courses-hero" className="mx-auto max-w-[22ch] text-h1 font-semibold text-paper">
            {hero.heading}
          </h1>
          <p className="mx-auto mt-6 max-w-[56ch] text-h4 text-fog">{hero.subhead}</p>
        </div>
      </section>

      <section aria-label="Courses" className="relative -mt-12 pb-[var(--section-y)]">
        <div className="wrap max-w-[64rem]">
          {courses.length > 0 ? (
            <ol className="flex flex-col gap-6">
              {courses.map((course, i) => {
                const name = course.title ?? course.slug;
                const badge = course.status ? card.badges[course.status as keyof typeof card.badges] : undefined;
                return (
                  <li key={course._id}>
                    <article className="grid gap-6 border border-line bg-white p-6 md:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] md:gap-8 md:p-8 lg:p-10">
                      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-mist">
                        {course.image ? (
                          <SanityImage image={{ ...course.image, alt: course.image.alt ?? card.imageAlt(name) }} sizes="(min-width: 768px) 192px, 100vw" className="h-full w-full object-cover" />
                        ) : (
                          <span aria-hidden="true" className="font-serif text-number text-teal">{String(i + 1).padStart(2, "0")}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        {badge && isSlotRenderable(badge) && (
                          <p className="mb-3 inline-block border border-teal px-3 py-1 text-small font-semibold text-teal">
                            <ContentText text={badge} />
                          </p>
                        )}
                        <h2 className="text-h3 font-semibold">
                          <Link href={routes.course(course.slug)} className="underline-offset-[0.18em] hover:underline">{name}</Link>
                        </h2>
                        {course.summary && <p className="mt-3 max-w-[60ch]">{course.summary}</p>}
                        <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                          <p className="font-serif text-h4 font-semibold"><ContentText text={course.priceDisplay ?? "[NEEDED: price display text in Sanity]"} /></p>
                          <ButtonLink href={routes.course(course.slug)} variant="secondary" className="w-full sm:w-auto">
                            {card.button}<span className="sr-only">: {name}</span>
                          </ButtonLink>
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="border border-line border-t-2 border-t-teal bg-white px-6 py-10 text-center sm:px-10 sm:py-12 lg:px-16 lg:py-14">
              <div className="mx-auto w-fit"><Seal size={72} /></div>
              <h2 className="mx-auto mt-6 max-w-[26ch] text-h2 font-semibold">{empty.heading}</h2>
              <p className="mx-auto mt-5 max-w-[60ch]">{empty.body}</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
                <ButtonLink href={empty.primary.href} size="lg" className="w-full sm:w-auto">
                  {empty.primary.label}
                </ButtonLink>
                <ButtonLink href={empty.secondary.href} variant="secondary" size="lg" className="w-full sm:w-auto">
                  {empty.secondary.label}
                </ButtonLink>
              </div>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="courses-not-sure" className="pb-10">
        <div className="wrap max-w-[64rem]">
          <div data-tone="mist" className="border border-line p-6 text-center sm:p-10 lg:p-12">
            <h2 id="courses-not-sure" className="text-h3 font-semibold">
              {notSure.heading}
            </h2>
            <p className="mx-auto mt-4 max-w-[56ch]">{notSure.body}</p>
            <ButtonLink href={notSure.cta.href} size="lg" className="mt-6 w-full sm:w-auto">
              {notSure.cta.label}
            </ButtonLink>
          </div>
          <p className="mx-auto mt-6 max-w-[64ch] text-center text-small text-fg-muted">
            <ContentText text={footerNote} />
          </p>
        </div>
      </section>
    </>
  );
}
