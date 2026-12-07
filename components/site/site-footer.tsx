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

const linkClass = "inline-flex min-h-12 items-center text-fg underline-offset-[0.18em] hover:underline";

/**
 * Footer (docs/design-spec.md 4.2): deep-teal room. Mobile stacks seal,
 * tagline, entity line, signup, nav groups, legal, social, disclaimer, ©.
 * Desktop: seal block 1-3, signup 4-7, nav 8-12, then a bottom row.
 */
export function SiteFooter({ settings }: { settings: SiteSettings | null }) {
  const columns = settings?.footerColumns?.length ? settings.footerColumns : DEFAULT_FOOTER_COLUMNS;
  const social = (settings ? (settings.socialLinks ?? []) : DEFAULT_SOCIAL).filter((s) => isLiveSocialUrl(s.url));
  const year = new Date().getFullYear();

  return (
    <footer data-tone="dark" className="room">
      <div className="wrap grid grid-cols-4 gap-x-4 gap-y-10 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
        <div className="col-span-4 md:col-span-8 lg:col-span-3">
          <Seal size={96} onDark />
          <p className="arc-label mt-5 text-brass">{FOOTER_COPY.tagline}</p>
          <p className="mt-3 max-w-[40ch] text-small text-fg-muted">{FOOTER_COPY.entityLine}</p>
        </div>

        <div className="col-span-4 md:col-span-8 lg:col-span-4">
          <SignupForm
            variant="compact"
            formLocation="footer"
            leadSource="newsletter"
            heading={FOOTER_COPY.signupHeading}
          />
        </div>

        <div className="col-span-4 grid gap-8 sm:grid-cols-3 md:col-span-8 lg:col-span-5 lg:gap-6">
          {columns.map((column, i) => (
            <nav key={i} aria-label={column.heading ?? "Footer"}>
              {column.heading && <h2 className="eyebrow font-sans">{column.heading}</h2>}
              <ul className="mt-2">
                {(column.links ?? []).map((link, j) => (
                  <li key={`${link.href}-${j}`} className="[&_a]:inline-flex [&_a]:min-h-12 [&_a]:items-center [&_a]:hover:underline">
                    <CmsLink link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="col-span-4 border-t border-fog/30 pt-8 md:col-span-8 lg:col-span-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <nav aria-label="Legal">
              <ul className="flex flex-wrap gap-x-6 text-small">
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
            {social.length > 0 && (
              <ul aria-label="Social profiles" className="flex gap-4">
                {social.map((profile) => (
                  <li key={profile.url}>
                    <a href={profile.url} className={`${linkClass} gap-2 text-small font-semibold`}>
                      {profile.platform.toLowerCase() === "youtube" && <Icon name="youtube" size={20} />}
                      <span>{profile.platform}</span>
                      <span className="sr-only"> (opens {profile.platform})</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="mt-6 text-small text-fg-muted">
            {FOOTER_COPY.disclaimer}{" "}
            <Link href="/disclaimer" className="inline-link">
              {FOOTER_COPY.disclaimerLink}
            </Link>
          </p>
          <p className="mt-2 text-small text-fg-muted">
            © {year} {SITE_NAME}
          </p>
        </div>
      </div>
    </footer>
  );
}
