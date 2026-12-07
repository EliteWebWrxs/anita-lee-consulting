import type { PageLink, PageSeo } from "./types";

export type ToolCard = { key: "checklist" | "calculator" | "quiz"; title: string; format: string; line: string; cta: PageLink; coverAlt?: string };

/** Resources hub (docs/content/pages/resources.md; design-spec 5.7). */
export const RESOURCES: {
  seo: PageSeo;
  hero: { heading: string; subhead: string };
  tools: ToolCard[];
  blog: { heading: string; all: PageLink; empty: string; read: string };
  close: { heading: string; body: string; cta: PageLink };
} = {
  seo: {
    title: "Free Resources for Clinician Entrepreneurs",
    description:
      "A startup checklist, a medspa profit calculator and a practice ownership self-check for clinicians building their own business. Free from Anita Lee.",
  },
  hero: {
    heading: "Free tools for clinicians building a business",
    subhead: "Start where you are. Each one takes a few minutes and gives you something you can use today.",
  },
  tools: [
    {
      key: "checklist",
      title: "Clinician to CEO Startup Checklist",
      format: "Free PDF",
      line: "The decisions, setup steps and questions to bring to your attorney and accountant before you open.",
      cta: { label: "Get the checklist", href: "/resources/clinician-to-ceo-startup-checklist" },
      coverAlt: "Cover of the Clinician to CEO Startup Checklist with the Anita Lee Consulting seal.",
    },
    {
      key: "calculator",
      title: "MedSpa Profit Calculator",
      format: "Free online tool · about 3 minutes [NEEDED: confirm time once built and tested]",
      line: "Enter your services, prices and costs. See your estimated monthly profit, margin and break-even.",
      cta: { label: "Run my numbers", href: "/resources/medspa-profit-calculator" },
    },
    {
      key: "quiz",
      title: "Are You Ready to Own a Practice?",
      format: "11 questions · about 3 minutes",
      line: "A self-check across five areas. See your stage and where to focus next.",
      cta: { label: "Take the self-check", href: "/resources/practice-ownership-readiness-quiz" },
    },
  ],
  blog: {
    heading: "From the blog",
    all: { label: "All articles", href: "/blog" },
    empty: "Articles are on the way. Get the checklist and you'll be the first to hear.",
    read: "Read the article",
  },
  close: {
    heading: "Ready for more than a checklist?",
    body: "The Clinician to CEO challenge is five days on structure, numbers and decisions.",
    cta: { label: "See the challenge", href: "/clinician-to-ceo" },
  },
};
