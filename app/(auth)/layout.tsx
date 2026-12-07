import type { Metadata } from "next";
import Link from "next/link";
import { RingMark } from "@/components/rings/ring-mark";
import { readMemberPrefs } from "@/lib/members/prefs-server";
import { AUTH_COPY } from "@/lib/members/member-copy";
import { NOINDEX } from "@/lib/seo/metadata";

export const metadata: Metadata = { robots: NOINDEX };

// Session-dependent pages: always per request, never prerendered (even when env vars are missing at build).
export const dynamic = "force-dynamic";

/**
 * Sign-in, password reset and claim pages (docs/design-spec.md 6.2). Member
 * tokens with the member's theme; one 440 px column; no marketing navigation.
 */
export default async function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { theme, textSize } = await readMemberPrefs();
  return (
    <div data-area="members" data-theme={theme} data-text-size={textSize} className="flex min-h-dvh flex-col">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <header className="mx-auto w-full max-w-[440px] px-6 pt-10">
        <Link href="/" className="mx-auto flex min-h-12 w-fit items-center gap-3 font-serif text-[1.125rem] font-semibold">
          <RingMark size={40} tone="member" />
          {AUTH_COPY.brand}
        </Link>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[440px] flex-1 px-6 pt-10 pb-16 focus:outline-none">
        {children}
      </main>
      <footer className="mx-auto flex w-full max-w-[440px] flex-wrap gap-x-6 px-6 pb-8 text-small">
        <Link href="/" className="flex min-h-12 items-center text-(--m-text-muted) hover:underline">
          {AUTH_COPY.backToSite}
        </Link>
        <Link href="/privacy" className="flex min-h-12 items-center text-(--m-text-muted) hover:underline">
          {AUTH_COPY.privacy}
        </Link>
      </footer>
    </div>
  );
}
