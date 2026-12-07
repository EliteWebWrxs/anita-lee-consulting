import Link from "next/link";
import { ConsentBanner, PrivacyChoicesButton } from "@/components/analytics/consent-banner";
import { RingMark } from "@/components/rings/ring-mark";
import { SiteJsonLd } from "@/components/seo/site-json-ld";
import { LivePreview } from "@/components/site/live-preview";
import { fetchPublic } from "@/lib/content/fetch";
import { SITE_SETTINGS_QUERY } from "@/lib/content/queries";
import type { SiteSettings } from "@/lib/content/types";
import { SITE_NAME } from "@/lib/site";

const footerLink = "inline-flex min-h-12 items-center hover:underline";

/**
 * Free-resource landing pages, tools and thank-you pages (docs/design-spec.md
 * 4.16): NO site navigation on purpose (one job per page, seo-plan 2.1). A
 * 56 px top bar with the ring mark and "← All free resources", and a one-line
 * paper footer.
 */
export default async function LandingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await fetchPublic<SiteSettings>(SITE_SETTINGS_QUERY);
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <header className="border-b border-line">
        <div className="wrap flex h-14 items-center justify-between gap-4">
          <Link href="/" aria-label={`${SITE_NAME}, home`} className="inline-flex min-h-12 min-w-12 items-center">
            <RingMark size={28} />
          </Link>
          <Link href="/resources" className="inline-flex min-h-12 items-center text-small font-semibold text-teal hover:underline">
            ← All free resources
          </Link>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <footer className="border-t border-line">
        <p className="wrap flex flex-wrap items-center gap-x-2 py-4 text-small text-ink-muted">
          <span>© {SITE_NAME}</span>
          <span aria-hidden="true">·</span>
          <Link href="/privacy" className={footerLink}>
            Privacy
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/disclaimer" className={footerLink}>
            Disclaimer
          </Link>
          <span aria-hidden="true">·</span>
          <PrivacyChoicesButton className={`${footerLink} cursor-pointer`} />
        </p>
      </footer>
      <ConsentBanner />
      <SiteJsonLd settings={settings} />
      <LivePreview />
    </>
  );
}
