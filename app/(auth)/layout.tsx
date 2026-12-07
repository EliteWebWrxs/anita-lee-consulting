import type { Metadata } from "next";
import Link from "next/link";
import { NOINDEX } from "@/lib/seo/metadata";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { robots: NOINDEX };

// Session-dependent pages: always per request, never prerendered (even when env vars are missing at build).
export const dynamic = "force-dynamic";

/** Sign-in, password reset and claim pages. Never indexed; no marketing navigation. */
export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header>
        <p>
          <Link href="/">{SITE_NAME}</Link>
        </p>
      </header>
      <main id="main">{children}</main>
    </>
  );
}
