/**
 * Homepage content model and the typed fallback (docs/design-spec.md 5.1).
 *
 * The fallback is the final copy from docs/content/pages/home.md, verbatim,
 * including its `[NEEDED: …]` markers (hidden in production by ContentText).
 * It renders whenever Sanity isn't configured or the home document has no
 * `home` content yet, and it seeds Studio (scripts/seed/home-page.ts).
 *
 * Kept free of imports so the seed script can load it with Node's type
 * stripping.
 */

export type HomeLink = { label: string; href: string };

export type StageChip = { value: string; label: string; line: string; links: HomeLink[] };

export type HomeArc = { key: "align" | "build" | "create"; name: string; line: string; links: HomeLink[] };

export type HomeContent = {
  seo: { title: string; description: string; ogImageAlt: string };
  speakerLink: HomeLink;
  hero: {
    eyebrow: string;
    /** First sentence of the H1 (roman). */
    headingLead: string;
    /** Second sentence of the H1, the one italic flourish. */
    headingTurn: string;
    subhead: string;
    primary: HomeLink;
    secondary: HomeLink;
    imageAlt: string;
    chipsLegend: string;
    chipsGroupLabel: string;
    chips: StageChip[];
  };
  path: { heading: string; intro: string; pullLine: string; arcs: HomeArc[] };
  challenge: {
    eyebrow: string;
    heading: string;
    body: string[];
    days: { label: string; line: string }[];
    facts: { label: string; value: string }[];
    closingLine: string;
    primary: HomeLink;
    secondary: HomeLink;
  };
  tools: {
    heading: string;
    calculator: { title: string; body: string; cta: HomeLink; note: string };
    quiz: { title: string; body: string; cta: HomeLink; note: string };
  };
  about: { heading: string; body: string; quote: string; credentials: string; link: HomeLink; imageAlt: string };
  speaking: { heading: string; body: string; link: HomeLink; imageAlt: string };
  signup: { heading: string; body: string; buttonLabel: string };
};

const QUIZ = "/resources/practice-ownership-readiness-quiz";
const CHECKLIST = "/resources/clinician-to-ceo-startup-checklist";
const CALCULATOR = "/resources/medspa-profit-calculator";
const JOIN = "/clinician-to-ceo#join";

export const HOME_FALLBACK: HomeContent = {
  seo: {
    title: "Anita Lee Consulting: Help for Clinicians Who Want to Own a Business",
    description:
      "For nurses, NPs, PAs, physicians and therapists building a practice, medspa or wellness business. Start with the Clinician to CEO challenge or book a call.",
    ogImageAlt: "Anita Lee at her desk in front of a teal wall and a round brass mirror.",
  },
  speakerLink: { label: "Booking a speaker? See talks →", href: "/speaking" },
  hero: {
    eyebrow: "For nurses · NPs · PAs · physicians · therapists",
    headingLead: "You know how to care for patients.",
    headingTurn: "Now build the business.",
    subhead:
      "Anita Lee helps clinicians start, structure and scale their own practice, medspa or wellness business. It starts with five days and one decision to move forward.",
    primary: { label: "Join the 5-day challenge", href: "/clinician-to-ceo" },
    secondary: { label: "Book a discovery call", href: "/book" },
    imageAlt: "Anita Lee at her desk in front of a teal wall and a round brass mirror, a podcast microphone beside her.",
    chipsLegend: "Where are you today?",
    chipsGroupLabel: "Choose where you are to see a suggested next step",
    chips: [
      {
        value: "exploring",
        label: "Exploring",
        line: "Not sure it's for you yet? Take the 11-question self-check and see where you are.",
        links: [{ label: "Take the self-check →", href: QUIZ }],
      },
      {
        value: "planning",
        label: "Planning",
        line: "You've decided to look seriously. Get the startup checklist and see what's ahead.",
        links: [{ label: "Get the checklist →", href: CHECKLIST }],
      },
      {
        value: "launching",
        label: "Launching",
        line: "You're putting the pieces together. Five days on structure, numbers and decisions.",
        links: [{ label: "See the challenge →", href: "/clinician-to-ceo" }],
      },
      {
        value: "scaling",
        label: "Scaling",
        line: "You're open and want clearer numbers. Run them, then talk it through.",
        links: [
          { label: "Open the profit calculator →", href: CALCULATOR },
          { label: "or book a call", href: "/book" },
        ],
      },
    ],
  },
  path: {
    heading: "Align. Build. Create.",
    intro: "Every owner goes around the same circle. Find your place on it and start there.",
    pullLine: "This isn't motivation. This is alignment.",
    arcs: [
      {
        key: "align",
        name: "Align",
        line: "Not sure where to start. [NEEDED: Anita's one-line meaning of Align]",
        links: [{ label: "Take the self-check", href: QUIZ }],
      },
      {
        key: "build",
        name: "Build",
        line: "Ready to structure it. [NEEDED: Anita's one-line meaning of Build]",
        links: [
          { label: "Get the startup checklist", href: CHECKLIST },
          { label: "Run your numbers", href: CALCULATOR },
        ],
      },
      {
        key: "create",
        name: "Create",
        line: "Launching or growing. [NEEDED: Anita's one-line meaning of Create]",
        links: [
          { label: "See courses", href: "/courses" },
          { label: "Talk about consulting", href: "/consulting" },
        ],
      },
    ],
  },
  challenge: {
    eyebrow: "Clinician to CEO: The MedSpa Profit Plan Challenge",
    heading: "Five days around the circle.",
    body: [
      "Clinician to CEO is a 5-day challenge for healthcare professionals ready to start, structure or scale a medspa, wellness or aesthetics business.",
      "Over five days you'll identify what's keeping you stuck, clarify where you're going, cut the distractions, and start building the structure and systems a business needs.",
    ],
    days: [
      { label: "Day 1", line: "[NEEDED: Day 1 focus, one line]" },
      { label: "Day 2", line: "[NEEDED: Day 2 focus, one line]" },
      { label: "Day 3", line: "[NEEDED: Day 3 focus, one line]" },
      { label: "Day 4", line: "[NEEDED: Day 4 focus, one line]" },
      { label: "Day 5", line: "[NEEDED: Day 5 focus, one line]" },
    ],
    facts: [
      { label: "Dates", value: "[NEEDED: challenge dates and time zone]" },
      { label: "Format", value: "[NEEDED: live online / recorded / both; platform]" },
      { label: "General Admission", value: "$97" },
      { label: "VIP", value: "$197, includes live Q&A" },
    ],
    closingLine: "5 days. One decision to move forward.",
    primary: { label: "Save my seat", href: JOIN },
    secondary: { label: "What's included in GA and VIP →", href: JOIN },
  },
  tools: {
    heading: "Two free tools. No sales call needed.",
    calculator: {
      title: "MedSpa Profit Calculator",
      // home.md ends this paragraph with a developer note ("[NEEDED: developer to
      // confirm the calculator never stores or sends typed numbers…]"). It is a
      // build check, not page copy, so it is not rendered (design-spec 5.1 §4).
      body: "Enter your services, prices and monthly costs. See an estimated monthly profit, your margin and how many services cover your fixed costs. Your numbers stay in your browser.",
      cta: { label: "Run my numbers", href: CALCULATOR },
      note: "Estimates only. Not financial advice.",
    },
    quiz: {
      title: "Are You Ready to Own a Practice?",
      body: "11 short questions about your groundwork, money, skills, support and market. You'll get your stage and the one area to work on next.",
      cta: { label: "Take the self-check", href: QUIZ },
      note: "A self-reflection tool, not a verdict.",
    },
  },
  about: {
    heading: "Meet Anita Lee",
    body: "Anita Lee is a speaker, entrepreneur and author. She helps people gain clarity, build stability and walk confidently in their purpose.",
    quote: "Three decades in healthcare taught me something valuable: Clinical expertise is not a business strategy.",
    credentials:
      "[NEEDED: credentials and background Anita approves for the homepage, e.g. licence, clinical roles, businesses owned. Leave out until supplied.]",
    link: { label: "Read Anita's story →", href: "/about" },
    imageAlt: "Anita Lee in a red dress, smiling, in her office.",
  },
  speaking: {
    heading: "Bring Anita to your event.",
    body: "Keynotes, workshops and leadership sessions for healthcare teams, conferences and professional groups.",
    link: { label: "See talks and check availability →", href: "/speaking" },
    imageAlt: "Anita Lee seated with a microphone, laughing during a Q&A.",
  },
  signup: {
    heading: "Start with the checklist.",
    body: "The Clinician to CEO Startup Checklist walks you through the decisions, setup steps and questions to bring to your attorney and accountant before you open. Free, as a PDF.",
    buttonLabel: "Email me the checklist",
  },
};

export const CHECKLIST_RESOURCE_SLUG = "clinician-to-ceo-startup-checklist";

/**
 * Merges the Sanity `home` object over the fallback, section by section: a
 * section Anita has filled in replaces the fallback section; anything
 * missing keeps the final copy from docs/content.
 */
export function resolveHomeContent(fromCms: Partial<HomeContent> | null | undefined): HomeContent {
  if (!fromCms) return HOME_FALLBACK;
  const pick = <K extends keyof HomeContent>(key: K): HomeContent[K] => {
    const value = fromCms[key];
    return value && typeof value === "object" ? { ...HOME_FALLBACK[key], ...withoutNulls(value) } : HOME_FALLBACK[key];
  };
  return {
    seo: pick("seo"),
    speakerLink: pick("speakerLink"),
    hero: pick("hero"),
    path: pick("path"),
    challenge: pick("challenge"),
    tools: pick("tools"),
    about: pick("about"),
    speaking: pick("speaking"),
    signup: pick("signup"),
  };
}

function withoutNulls<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0) && v !== ""),
  ) as Partial<T>;
}

/** Drops the trailing "→" from a label (the ArrowLink draws its own arrow). */
export function withoutArrow(label: string): string {
  return label.replace(/\s*→\s*$/, "");
}
