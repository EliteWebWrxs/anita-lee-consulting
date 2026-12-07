import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/lib/auth/actions";
import { memberRoutes } from "@/lib/routes";
import { NOINDEX } from "@/lib/seo/metadata";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: { default: "Members", template: `%s | ${SITE_NAME}` }, robots: NOINDEX };

// Per-member pages: always rendered per request, never cached or prerendered.
export const dynamic = "force-dynamic";

/**
 * Member area shell. It does NOT check the session: layouts don't re-run on
 * navigation, so every page checks with lib/members/guards.ts.
 */
export default function MembersLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header>
        <a href="#main">Skip to content</a>
        <p>
          <Link href="/">{SITE_NAME}</Link>
        </p>
        <nav aria-label="Member">
          <ul>
            <li>
              <Link href={memberRoutes.dashboard()}>Today</Link>
            </li>
            <li>
              <Link href={memberRoutes.account()}>Account</Link>
            </li>
          </ul>
        </nav>
        <form action={signOut}>
          <button type="submit">Sign out</button>
        </form>
      </header>
      <main id="main">{children}</main>
    </>
  );
}
