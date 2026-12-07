import Link from "next/link";
import { PrivacyChoicesButton } from "@/components/analytics/consent-banner";
import { CmsLink } from "@/components/content/cms-link";
import { SignupForm } from "@/components/forms/signup-form";
import { Seal } from "@/components/rings/seal";
import { Icon } from "@/components/ui/icon";
import { FOOTER_COPY } from "@/lib/content/microcopy";
import type { SiteSettings } from "@/lib/content/types";
import { SITE_NAME } from "@/lib/site";
import { DEFAULT_FOOTER_COLUMNS, DEFAULT_SOCIAL, isLiveSocialUrl, LEGAL_LINKS } from "./nav-links";

const linkClass = "inline-flex min-h-12 items-center py-2 text-fg underline-offset-[0.18em] hover:underline";

/** Brand, grouped navigation and signup, followed by a separate legal bar. */
export function SiteFooter({ settings }: { settings: SiteSettings | null }) {
  const columns = settings?.footerColumns?.length ? settings.footerColumns : DEFAULT_FOOTER_COLUMNS;
  const social = (settings ? (settings.socialLinks ?? []) : DEFAULT_SOCIAL).filter((s) => isLiveSocialUrl(s.url));
  const year = new Date().getFullYear();

  return (
    <footer data-tone="dark" className="pt-14 pb-6 lg:pt-16">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col items-center text-center lg:col-span-3 lg:items-start lg:text-left">
            <Link href="/" aria-label={`${SITE_NAME}, home`} className="inline-flex rounded-full">
              <Seal size={72} onDark alt="" />
            </Link>
            <p className="arc-label mt-5 text-brass">{FOOTER_COPY.tagline}</p>
            <p className="mt-4 max-w-[44ch] text-small leading-relaxed text-fg-muted">{FOOTER_COPY.entityLine}</p>
            {social.length > 0 && (
              <ul aria-label="Social profiles" className="mt-4 flex flex-wrap justify-center gap-x-5 lg:justify-start">
                {social.map((profile) => (
                  <li key={profile.url}>
                    <a href={profile.url} className={`${linkClass} gap-2 text-small font-semibold`}>
                      {profile.platform.toLowerCase() === "youtube" && <Icon name="youtube" size={20} />}
                      {profile.platform.toLowerCase() === "instagram" && <Icon name="instagram" size={20} />}
                      <span>{profile.platform}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="order-3 grid gap-8 sm:grid-cols-3 lg:order-2 lg:col-span-5 lg:gap-5">
            {columns.map((column, i) => (
              <nav key={i} aria-label={column.heading ?? "Footer"} className="min-w-0">
                {column.heading && <h2 className="eyebrow font-sans">{column.heading}</h2>}
                <ul className="mt-3 grid grid-cols-2 gap-x-4 text-ui sm:grid-cols-1">
                  {(column.links ?? []).map((link, j) => (
                    <li key={`${link.href}-${j}`} className="min-w-0 [&_a]:inline-flex [&_a]:min-h-12 [&_a]:items-center [&_a]:py-2 [&_a]:underline-offset-[0.18em] [&_a]:hover:underline">
                      <CmsLink link={link} />
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="order-2 min-w-0 border border-fog/30 bg-white/5 p-5 sm:p-6 lg:order-3 lg:col-span-4 lg:self-start [&_[data-slot=button]]:w-full">
            <SignupForm
              variant="compact"
              formLocation="footer"
              leadSource="newsletter"
              heading={FOOTER_COPY.signupHeading}
            />
          </div>
        </div>

        <div className="mt-10 border-t border-fog/30 pt-5 lg:mt-12">
          <nav aria-label="Legal">
            <ul className="flex flex-wrap justify-center gap-x-5 text-small lg:justify-start lg:gap-x-6">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href ?? "/"} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <PrivacyChoicesButton className={`${linkClass} cursor-pointer`} />
              </li>
            </ul>
          </nav>
          <div className="mt-3 flex flex-col gap-3 text-center text-small text-fg-muted lg:flex-row lg:items-baseline lg:justify-between lg:gap-8 lg:text-left">
            <p className="max-w-[64ch] self-center lg:max-w-none lg:self-auto">
              {FOOTER_COPY.disclaimer}{" "}
              <Link href="/disclaimer" className="inline-link">
                {FOOTER_COPY.disclaimerLink}
              </Link>
            </p>
            <p className="shrink-0">© {year} {SITE_NAME}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
