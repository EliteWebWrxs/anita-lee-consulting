import type { PageSeo } from "./types";

type Legal = { slug: string; path: string; title: string; seo: PageSeo; fallback: string };

const ATTORNEY = (what: string) => `[NEEDED: ${what} from Anita or her attorney (intake Q10). Must not launch empty.]`;

/** Legal pages (docs/design-spec.md 5.10; seo-plan 3). Text comes from Sanity; these are the fallbacks. */
export const LEGAL: Record<"privacy" | "terms" | "refund" | "disclaimer", Legal> = {
  privacy: {
    slug: "privacy",
    path: "/privacy",
    title: "Privacy Policy",
    seo: { title: "Privacy Policy", description: "How Anita Lee Consulting collects, uses and protects your information." },
    fallback: ATTORNEY("privacy policy covering Mailchimp, GA4, Stripe, Cal.com, Supabase and Mux"),
  },
  terms: {
    slug: "terms",
    path: "/terms",
    title: "Terms of Use",
    seo: { title: "Terms of Use", description: "The terms for using the Anita Lee Consulting website, courses and challenge." },
    fallback: ATTORNEY("terms of use and terms of sale"),
  },
  refund: {
    slug: "refund-policy",
    path: "/refund-policy",
    title: "Refund Policy",
    seo: { title: "Refund Policy", description: "The refund policy for purchases from Anita Lee Consulting." },
    fallback: ATTORNEY("refund policy for the challenge and each course"),
  },
  disclaimer: {
    slug: "disclaimer",
    path: "/disclaimer",
    title: "Disclaimer",
    seo: { title: "Disclaimer", description: "Anita Lee Consulting provides business education, not legal, financial, tax, licensing or clinical advice." },
    // Short form from docs/content/microcopy/forms-and-site.md (REVIEW: Anita/attorney).
    fallback:
      "Everything on this site, including the challenge, courses, free tools, emails and blog, is education about running a business. It is not legal, financial, tax, accounting, licensing or clinical advice, and it doesn't create a professional relationship. Rules on who can own and run a medspa, practice or health business differ by state and by licence. Talk to a qualified healthcare attorney, accountant and your licensing board before you make decisions. Calculator results are estimates based only on the numbers you enter. No income or business result is promised or implied.",
  },
};
