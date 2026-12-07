import type { Link } from "@/lib/content/types";

/** Used until Site settings navigation is filled in (docs/seo-plan.md 2.1). */
export const DEFAULT_MAIN_NAV: Link[] = [
  { label: "Clinician to CEO", href: "/clinician-to-ceo", openInNewTab: false },
  { label: "Courses", href: "/courses", openInNewTab: false },
  { label: "Consulting", href: "/consulting", openInNewTab: false },
  { label: "Speaking", href: "/speaking", openInNewTab: false },
  { label: "Resources", href: "/resources", openInNewTab: false },
  { label: "About", href: "/about", openInNewTab: false },
];

export const FOOTER_LINKS: Link[] = [
  { label: "Blog", href: "/blog", openInNewTab: false },
  { label: "Contact", href: "/contact", openInNewTab: false },
  { label: "Book a call", href: "/book", openInNewTab: false },
];

export const LEGAL_LINKS: Link[] = [
  { label: "Privacy", href: "/privacy", openInNewTab: false },
  { label: "Terms", href: "/terms", openInNewTab: false },
  { label: "Refund policy", href: "/refund-policy", openInNewTab: false },
  { label: "Disclaimer", href: "/disclaimer", openInNewTab: false },
];
