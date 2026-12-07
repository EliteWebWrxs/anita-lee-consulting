import type { Metadata } from "next";
import Link from "next/link";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

/** Real 404 with useful next steps (docs/seo-plan.md 5.7). */
export default function NotFound() {
  return (
    <main id="main">
      <h1>We couldn’t find that page</h1>
      <p>It may have moved when the site was rebuilt.</p>
      <ul>
        <li>
          <Link href={routes.home()}>Home</Link>
        </li>
        <li>
          <Link href={routes.coursesIndex()}>Courses</Link>
        </li>
        <li>
          <Link href={routes.resourcesIndex()}>Free resources</Link>
        </li>
        <li>
          <Link href={routes.blogIndex()}>Blog</Link>
        </li>
        <li>
          <Link href="/contact">Contact</Link>
        </li>
      </ul>
    </main>
  );
}
