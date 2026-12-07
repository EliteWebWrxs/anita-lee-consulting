import type { PageLink, PageSeo } from "./types";

/**
 * Blog (design-spec 4.18; seo-plan 3). No blog page exists in docs/content:
 * the H1 follows the SEO title, the empty line is the design spec's draft,
 * and the post CTA and author lines reuse approved copy from other pages.
 */
export const BLOG: {
  seo: PageSeo;
  eyebrow: string;
  heading: string;
  empty: { line: string; signupHeading: string; tools: PageLink[] };
  read: string;
  author: { byline: string; line: string; link: PageLink };
  cta: { heading: string; body: string; link: PageLink };
} = {
  seo: {
    title: "Blog: Business Guidance for Clinician Entrepreneurs",
    description: "Articles from Anita Lee for clinicians starting, structuring and scaling a practice, medspa or wellness business.",
  },
  eyebrow: "Blog",
  heading: "Business guidance for clinician entrepreneurs",
  empty: {
    line: "The first articles are on their way.",
    signupHeading: "Get the startup checklist",
    tools: [
      { label: "Clinician to CEO Startup Checklist", href: "/resources/clinician-to-ceo-startup-checklist" },
      { label: "MedSpa Profit Calculator", href: "/resources/medspa-profit-calculator" },
      { label: "Are You Ready to Own a Practice?", href: "/resources/practice-ownership-readiness-quiz" },
    ],
  },
  read: "Read the article",
  author: {
    byline: "By Anita Lee",
    line: "Anita Lee is a speaker, entrepreneur and author with three decades in healthcare.",
    link: { label: "More about Anita", href: "/about" },
  },
  cta: {
    heading: "Ready for more than a checklist?",
    body: "The Clinician to CEO challenge is five days on structure, numbers and decisions.",
    link: { label: "See the challenge", href: "/clinician-to-ceo" },
  },
};
