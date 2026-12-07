import Link from "next/link";
import { Needed } from "@/components/content/needed";
import { SanityImage } from "@/components/content/sanity-image";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSE_CATALOG_QUERY } from "@/lib/courses/queries";
import type { CourseCard } from "@/lib/courses/types";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "Courses for Clinicians Building a Business", path: routes.coursesIndex() });

export default async function CoursesPage() {
  const courses = await fetchCourses<CourseCard[]>(PUBLIC_COURSE_CATALOG_QUERY);

  return (
    <article>
      <h1>Courses</h1>
      {!courses || courses.length === 0 ? (
        <Needed>courses at launch: names, formats and prices (intake Q1)</Needed>
      ) : (
        <ul>
          {courses.map((course) => (
            <li key={course._id}>
              <article>
                <SanityImage image={course.image} sizes="(max-width: 720px) 100vw, 360px" />
                <h2>
                  <Link href={routes.course(course.slug)}>{course.title}</Link>
                </h2>
                {course.summary && <p>{course.summary}</p>}
                {course.status === "comingSoon" && <p>Coming soon</p>}
                {course.priceDisplay && <p>{course.priceDisplay}</p>}
              </article>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
