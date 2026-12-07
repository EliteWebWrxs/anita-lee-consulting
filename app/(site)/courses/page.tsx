import type { Metadata } from "next";
import { ContentText } from "@/components/content/needed";
import { SanityImage } from "@/components/content/sanity-image";
import { RoomRows } from "@/components/page/room-rows";
import { JsonLd } from "@/components/seo/json-ld";
import { ArrowLink, ButtonLink } from "@/components/ui/button";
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
      <section aria-labelledby="courses-hero" className="room pb-12">
        <div className="wrap">
          <h1 id="courses-hero" className="max-w-[22ch] text-h1 font-semibold">
            {hero.heading}
          </h1>
          <p className="mt-5 max-w-[56ch] text-h4">{hero.subhead}</p>
        </div>
      </section>

      <section aria-label="Courses" className="pb-[var(--section-y)]">
        <div className="wrap">
          {courses.length > 0 ? (
            <RoomRows
              rows={courses.map((course, i) => {
                const name = course.title ?? course.slug;
                const badge = course.status ? card.badges[course.status as keyof typeof card.badges] : undefined;
                return {
                  key: course._id,
                  title: name,
                  href: routes.course(course.slug),
                  lead: course.image ? (
                    <div className="relative h-24 w-24 overflow-hidden">
                      <SanityImage image={{ ...course.image, alt: course.image.alt ?? card.imageAlt(name) }} sizes="96px" className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <span aria-hidden="true" className="font-serif text-h2 font-semibold text-brass-ink">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  ),
                  body: course.summary ? [course.summary] : [],
                  meta: [course.priceDisplay ?? "[NEEDED: price display text in Sanity]", ...(badge && isSlotRenderable(badge) ? [badge] : [])],
                  children: (
                    <ArrowLink href={routes.course(course.slug)}>
                      {card.button}
                      <span className="sr-only">: {name}</span>
                    </ArrowLink>
                  ),
                };
              })}
            />
          ) : (
            <div className="border-t border-line pt-12">
              <h2 className="text-h2 font-semibold">{empty.heading}</h2>
              <p className="mt-4 max-w-[60ch]">{empty.body}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={empty.primary.href} size="lg">
                  {empty.primary.label}
                </ButtonLink>
                <ButtonLink href={empty.secondary.href} variant="secondary" size="lg">
                  {empty.secondary.label}
                </ButtonLink>
              </div>
            </div>
          )}
        </div>
      </section>

      <section data-tone="mist" aria-labelledby="courses-not-sure" className="room">
        <div className="wrap">
          <h2 id="courses-not-sure" className="text-h2 font-semibold">
            {notSure.heading}
          </h2>
          <p className="mt-4 max-w-[56ch]">{notSure.body}</p>
          <ButtonLink href={notSure.cta.href} size="lg" className="mt-8 w-full sm:w-auto">
            {notSure.cta.label}
          </ButtonLink>
        </div>
      </section>

      <p className="wrap py-10 text-small">
        <ContentText text={footerNote} />
      </p>
    </>
  );
}
