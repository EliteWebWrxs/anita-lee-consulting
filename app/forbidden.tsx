import type { Metadata } from "next";
import Link from "next/link";
import { memberRoutes, routes } from "@/lib/routes";

export const metadata: Metadata = { title: "No access", robots: { index: false, follow: false } };

/** 403 for signed-in members without access to a course (never bought, refunded, revoked or expired). */
export default function Forbidden() {
  return (
    <main id="main">
      <h1>This course isn’t on your account</h1>
      <p>If you bought it with a different email address, use the link in your purchase email to add it to this account.</p>
      <ul>
        <li>
          <Link href={memberRoutes.dashboard()}>Your courses</Link>
        </li>
        <li>
          <Link href={routes.coursesIndex()}>See all courses</Link>
        </li>
        <li>
          <Link href="/contact">Contact support</Link>
        </li>
      </ul>
    </main>
  );
}
