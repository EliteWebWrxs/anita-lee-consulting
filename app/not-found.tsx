import type { Metadata } from "next";
import Link from "next/link";
import { SiteChrome } from "@/components/site/site-chrome";
import { ArrowLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

/** Copy: docs/content/pages/404.md. */
const LINKS = [
  { label: "Clinician to CEO challenge", href: "/clinician-to-ceo" },
  { label: "Free resources", href: "/resources" },
  { label: "Book a discovery call", href: "/book" },
  { label: "Home", href: "/" },
];

/** Real 404 (docs/design-spec.md 4.19; seo-plan 5.7): no rings, no photo, site header and footer. */
export default function NotFound() {
  return (
    <SiteChrome popup={false}>
      <section className="room">
        <div className="wrap max-w-[560px]">
          <p className="eyebrow">404</p>
          <h1 className="mt-2 text-h1 font-semibold">This page isn&apos;t here.</h1>
          <p className="mt-5">It may have moved when the site was rebuilt, or the link has a typo. Here&apos;s where most people are headed:</p>
          <ul className="mt-6 border-t border-line">
            {LINKS.map((link) => (
              <li key={link.href} className="border-b border-line">
                <ArrowLink href={link.href} className="min-h-12">
                  {link.label}
                </ArrowLink>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-small">
            Looking for your course?{" "}
            <Link href="/sign-in" className="inline-link">
              Sign in →
            </Link>
          </p>
        </div>
      </section>
    </SiteChrome>
  );
}
