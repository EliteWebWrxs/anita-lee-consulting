import type { Link } from "@/lib/content/types";
import { memberRoutes } from "@/lib/routes";

const link = (label: string, href: string): Link => ({ label, href, openInNewTab: false });

/** Used until Site settings navigation is filled in (docs/seo-plan.md 2.1). */
export const DEFAULT_MAIN_NAV: Link[] = [
  link("Clinician to CEO", "/clinician-to-ceo"),
  link("Courses", "/courses"),
  link("Consulting", "/consulting"),
  link("Speaking", "/speaking"),
  link("Resources", "/resources"),
  link("About", "/about"),
];

/** Footer columns from docs/content/microcopy/forms-and-site.md → Footer. */
export const DEFAULT_FOOTER_COLUMNS: { heading: string; links: Link[] }[] = [
  {
    heading: "Work with Anita",
    links: [
      link("Clinician to CEO", "/clinician-to-ceo"),
      link("Courses", "/courses"),
      link("Consulting", "/consulting"),
      link("Speaking", "/speaking"),
      link("Book a call", "/book"),
    ],
  },
  {
    heading: "Free",
    links: [
      link("Startup checklist", "/resources/clinician-to-ceo-startup-checklist"),
      link("Profit calculator", "/resources/medspa-profit-calculator"),
      link("Self-check", "/resources/practice-ownership-readiness-quiz"),
      link("Blog", "/blog"),
    ],
  },
  {
    heading: "About",
    links: [link("About Anita", "/about"), link("Contact", "/contact"), link("Member sign in", memberRoutes.signIn())],
  },
];

export const LEGAL_LINKS: Link[] = [
  link("Privacy", "/privacy"),
  link("Terms", "/terms"),
  link("Refund policy", "/refund-policy"),
  link("Disclaimer", "/disclaimer"),
];

/** Social profiles shown when Sanity has none: only profiles confirmed live (4.2). */
export const DEFAULT_SOCIAL = [
  { platform: "YouTube", url: "https://www.youtube.com/@anitaleeconsulting" },
  { platform: "Instagram", url: "https://www.instagram.com/anitalee_consulting/" },
];

/** A real, absolute social URL (never "#" or empty). */
export function isLiveSocialUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}
