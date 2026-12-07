import type { ResourceLandingCopy } from "@/components/content/resource-landing";

/** Copy: docs/content/resources/startup-checklist.md, "A. Landing page" (verbatim). Sanity fields override when filled in. */
export const CHECKLIST = {
  slug: "clinician-to-ceo-startup-checklist",
  seo: {
    title: "Clinician to CEO Startup Checklist: Free PDF for Clinicians",
    description:
      "A free printable checklist for nurses, NPs, PAs, physicians and therapists starting a practice, medspa or wellness business. Decisions, setup steps, and questions for your attorney.",
  },
  eyebrow: "Free · PDF",
  heading: "The Clinician to CEO Startup Checklist",
  subhead: "Every decision, setup step and question to bring to your attorney and accountant, in the order you'll need them.",
  insideHeading: "What's inside",
  inside: [
    { label: "Align:", text: "your model, your services, and the questions to ask about your state's rules before you spend money." },
    { label: "Build:", text: "structure, money, insurance, space and systems." },
    { label: "Create:", text: "your offers, your first clients, your first hire and your first 90 days." },
  ],
  insideNote: "[NEEDED: page count once the PDF is laid out]",
  button: "Email me the checklist",
  madeByHeading: "Who made this",
  madeBy: "Anita Lee is a speaker, entrepreneur and author with three decades in healthcare. \"Clinical expertise is not a business strategy.\" This checklist is where the business strategy starts.",
  photoAlt: "Anita Lee smiling at her desk.",
  body: [
    {
      label: "Who it's for:",
      text: "Clinicians thinking about, planning or setting up their own practice, medspa, wellness or aesthetics business. It works whether you're months away or already signing a lease.",
    },
    {
      label: "What it isn't:",
      text: "Legal or financial advice. It doesn't tell you what your state allows. It tells you what to ask, and who to ask.",
      review: true,
    },
  ],
  reviewNeeded: "[NEEDED: Anita/attorney review]",
  /** When the cover is added in Sanity, its alt text is: "First page of the Clinician to CEO Startup Checklist, showing the Align section." */
  coverNeeded: "[NEEDED: checklist cover image once the PDF is laid out]",
  /** PDF last page disclaimer ("see PDF disclaimer below"). */
  disclaimer: "Business education, not legal, financial or clinical advice.",
  aboutLink: { label: "About Anita", href: "/about" },
} as const satisfies ResourceLandingCopy & { seo: { title: string; description: string } };
