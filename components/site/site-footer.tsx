import Link from "next/link";
import type { SiteSettings } from "@/lib/content/types";
import { memberRoutes } from "@/lib/routes";
import { SITE_NAME } from "@/lib/site";
import { CmsLink } from "@/components/content/cms-link";
import { SignupForm } from "@/components/forms/signup-form";
import { FOOTER_LINKS, LEGAL_LINKS } from "./nav-links";

export function SiteFooter({ settings }: { settings: SiteSettings | null }) {
  const columns = settings?.footerColumns?.length
    ? settings.footerColumns
    : [{ heading: null, links: FOOTER_LINKS }];

  return (
    <footer>
      <p>Align, Build, Create.</p>
      <SignupForm formLocation="footer" leadSource="newsletter" askInterest heading="Get Anita’s emails" />
      {columns.map((column, i) => (
        <nav key={i} aria-label={column.heading ?? "Footer"}>
          {column.heading && <h2>{column.heading}</h2>}
          <ul>
            {(column.links ?? []).map((link, j) => (
              <li key={`${link.href}-${j}`}>
                <CmsLink link={link} />
              </li>
            ))}
          </ul>
        </nav>
      ))}
      <nav aria-label="Legal">
        <ul>
          {LEGAL_LINKS.map((link) => (
            <li key={link.href}>
              <CmsLink link={link} />
            </li>
          ))}
          <li>
            <Link href={memberRoutes.signIn()}>Member sign in</Link>
          </li>
        </ul>
      </nav>
      {settings?.socialLinks && settings.socialLinks.length > 0 && (
        <ul aria-label="Social profiles">
          {settings.socialLinks.map((social) => (
            <li key={social.url}>
              <a href={social.url}>{social.platform}</a>
            </li>
          ))}
        </ul>
      )}
      {settings?.footerText && <p>{settings.footerText}</p>}
      <p>
        © {SITE_NAME}. Educational content, not legal or financial advice. <Link href="/disclaimer">Disclaimer</Link>
      </p>
    </footer>
  );
}
