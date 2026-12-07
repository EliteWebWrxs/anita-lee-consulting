import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Needed } from "@/components/content/needed";
import { RichText } from "@/components/content/rich-text";
import { SanityImage } from "@/components/content/sanity-image";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSE_SALES_QUERY } from "@/lib/courses/queries";
import type { CourseSalesPage } from "@/lib/courses/types";
import { memberRoutes, routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

/**
 * Course sales page. Reads ONLY the allow-listed public fields
 * (PUBLIC_COURSE_SALES_QUERY): sales copy and the outline of module and
 * lesson titles. Never lesson body, video or downloads.
 */
const getCourse = cache((slug: string) => fetchCourses<CourseSalesPage>(PUBLIC_COURSE_SALES_QUERY, { slug }));

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) return { title: "Course" };
  return pageMetadata({
    title: course.title ?? "Course",
    description: course.summary,
    path: routes.course(slug),
    seo: course.seo,
  });
}

export default async function CourseSalesPage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  return (
    <article>
      <nav aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href={routes.coursesIndex()}>Courses</Link>
          </li>
          <li aria-current="page">{course.title}</li>
        </ol>
      </nav>

      <h1>{course.headline ?? course.title}</h1>
      {course.subheadline && <p>{course.subheadline}</p>}
      <SanityImage image={course.image} priority sizes="(max-width: 720px) 100vw, 720px" />

      <ListSection id="outcomes" heading="What you'll be able to do" items={course.outcomes} />
      <ListSection id="audience" heading="Who it is for" items={course.audience} />
      <ListSection id="not-for" heading="Who it is not for" items={course.notFor} />

      {course.salesBody ? <RichText value={course.salesBody} /> : <Needed>sales page copy for this course</Needed>}

      <section aria-labelledby="curriculum">
        <h2 id="curriculum">What’s inside</h2>
        {course.modules && course.modules.length > 0 ? (
          <ol>
            {course.modules.map((courseModule) => (
              <li key={courseModule._id}>
                <h3>{courseModule.title}</h3>
                {courseModule.summary && <p>{courseModule.summary}</p>}
                <ol>
                  {(courseModule.lessons ?? []).map((lesson) => (
                    <li key={lesson._id}>
                      {lesson.title}
                      {lesson.summary && <p>{lesson.summary}</p>}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        ) : (
          <Needed>curriculum outline</Needed>
        )}
      </section>

      <section aria-labelledby="enrol">
        <h2 id="enrol">Enrol</h2>
        {course.priceDisplay ? <p>{course.priceDisplay}</p> : <Needed>price (intake Q1)</Needed>}
        {course.status === "open" && (
          // Stripe Checkout (server-created session) is connected in phase 4. analytics: begin_checkout.
          <p>
            <button type="button" disabled>
              Enrol (checkout connected in phase 4)
            </button>
          </p>
        )}
        {course.status === "comingSoon" && <p>Coming soon.</p>}
        {course.status === "closed" && <p>Enrolment is closed.</p>}
        <p>
          Already enrolled? <Link href={memberRoutes.course(slug)}>Go to the course</Link>
        </p>
      </section>

      {course.salesFaqs && course.salesFaqs.length > 0 && (
        <section aria-labelledby="faqs">
          <h2 id="faqs">Questions</h2>
          <dl>
            {course.salesFaqs.map((faq) => (
              <div key={faq._key}>
                <dt>{faq.question}</dt>
                <dd>{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </article>
  );
}

function ListSection({ id, heading, items }: { id: string; heading: string; items: string[] | null }) {
  if (!items || items.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{heading}</h2>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
