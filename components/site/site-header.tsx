import Link from "next/link";
import type { SiteSettings } from "@/lib/content/types";
import { SITE_NAME } from "@/lib/site";
import { CmsLink } from "@/components/content/cms-link";
import { DEFAULT_MAIN_NAV } from "./nav-links";

export function SiteHeader({ settings }: { settings: SiteSettings | null }) {
  const nav = settings?.mainNavigation?.length ? settings.mainNavigation : DEFAULT_MAIN_NAV;
  return (
    <header>
      <a href="#main">Skip to content</a>
      <p>
        <Link href="/">{settings?.siteTitle ?? SITE_NAME}</Link>
      </p>
      <nav aria-label="Main">
        <ul>
          {nav.map((link, i) => (
            <li key={`${link.href}-${i}`}>
              <CmsLink link={link} />
            </li>
          ))}
        </ul>
      </nav>
      <p>
        <Link href="/book">Book a call</Link>
      </p>
    </header>
  );
}
