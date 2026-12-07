import Link from "next/link";
import { RingMark } from "@/components/rings/ring-mark";
import { buttonClass } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/content/types";
import { NAV_COPY } from "@/lib/content/microcopy";
import { memberRoutes } from "@/lib/routes";
import { HeaderMenu } from "./header-menu";
import { DEFAULT_MAIN_NAV } from "./nav-links";
import { NavList, type NavItem } from "./nav-list";

export const SPEAKER_LINK: NavItem = { label: "Booking a speaker? See talks →", href: "/speaking" };

function toNavItems(settings: SiteSettings | null): NavItem[] {
  const nav = settings?.mainNavigation?.length ? settings.mainNavigation : DEFAULT_MAIN_NAV;
  return nav.flatMap((link) => (link.href && link.label ? [{ label: link.label, href: link.href }] : []));
}

/** Mark + wordmark, one link (2.9). */
export function Lockup({ tone = "light", markSize = 28 }: { tone?: "light" | "dark"; markSize?: number }) {
  return (
    <Link href="/" aria-label={NAV_COPY.homeLinkName} className="flex min-h-12 shrink-0 items-center gap-2.5 text-fg">
      <RingMark size={markSize} tone={tone} />
      <span className="flex flex-col leading-none" aria-hidden="true">
        <span className="font-serif text-[1.125rem] font-semibold">Anita Lee</span>
        <span className="mt-1 text-[0.6875rem] font-semibold tracking-[0.2em] uppercase">Consulting</span>
      </span>
    </Link>
  );
}

/**
 * Site header (docs/design-spec.md 4.1). Mobile: 56 px, static. Desktop:
 * 72 px, sticky. `tone="dark"` blends into a deep-teal hero (home,
 * challenge, speaking). `speakerStrip` adds the mobile "Booking a speaker?"
 * strip under the header (home only).
 */
export function SiteHeader({
  settings,
  tone = "light",
  speakerStrip = false,
}: {
  settings: SiteSettings | null;
  tone?: "light" | "dark";
  speakerStrip?: boolean;
}) {
  const items = toNavItems(settings);
  return (
    <>
      <a href="#main" className="skip-link">
        {NAV_COPY.skipLink}
      </a>
      <header
        data-tone={tone === "dark" ? "dark" : undefined}
        className={`z-(--z-header) bg-bg lg:sticky lg:top-0 ${tone === "dark" ? "" : "border-b border-line"}`}
      >
        <div className="wrap flex min-h-14 items-center gap-3 py-1 lg:min-h-18 lg:gap-4">
          <Lockup tone={tone} />
          <nav aria-label="Main" className="mx-auto hidden lg:block">
            <NavList items={items} />
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-0 lg:gap-5">
            <Link
              href={SPEAKER_LINK.href}
              className="hidden min-h-12 items-center text-small font-semibold text-link hover:underline xl:inline-flex"
            >
              {SPEAKER_LINK.label}
            </Link>
            <Link
              href="/book"
              className="hidden min-h-12 items-center whitespace-nowrap px-2 text-ui font-semibold text-link underline-offset-[0.18em] hover:underline min-[400px]:inline-flex lg:hidden"
            >
              {NAV_COPY.bookCall}
            </Link>
            <Link
              href={memberRoutes.signIn()}
              className="hidden min-h-12 items-center whitespace-nowrap text-small font-semibold text-link hover:underline lg:inline-flex"
            >
              {NAV_COPY.memberSignIn}
            </Link>
            <Link href="/book" className={buttonClass({ variant: "secondary", className: "hidden lg:inline-flex" })}>
              {NAV_COPY.bookCall}
            </Link>
            <div className="lg:hidden">
              <HeaderMenu items={items} speakerLink={SPEAKER_LINK} signInHref={memberRoutes.signIn()} />
            </div>
          </div>
        </div>
      </header>
      {speakerStrip && (
        <div data-tone="dark" className="speaker-strip lg:hidden">
          <div className="wrap flex min-h-11 items-center justify-end">
            <Link href={SPEAKER_LINK.href} className="inline-flex min-h-11 items-center text-small font-semibold text-link hover:underline">
              {SPEAKER_LINK.label}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
