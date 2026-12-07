import type { Faq } from "@/components/page/faq-list";
import type { PageLink, PageSeo } from "./types";

export const COACH_VIDEO = { id: "orfeP9LEQv4", title: "The 2-Client Rule That Builds a $250K Practice" } as const;

export type Session = { name: string; tagline?: string; body: string; scope: string };

/** Consulting (docs/content/pages/consulting.md; design-spec 5.3). */
export const CONSULTING: {
  seo: PageSeo;
  hero: { heading: string; subhead: string; primary: PageLink; secondary: PageLink; imageAlt: string };
  ways: {
    heading: string;
    clinicians: { title: string; body: string; scope: string; cta: PageLink };
    organizations: { title: string; body: string; services: { label: string; text: string }[]; scope: string; cta: PageLink };
  };
  boundary: { heading: string; body: string };
  sessions: { heading: string; items: Session[]; cta: string; ctaNote: string };
  video: { heading: string; posterAlt: string; caption: string };
  process: { heading: string; steps: { lead: string; text: string }[] };
  faqs: Faq[];
  close: { heading: string; cta: PageLink };
} = {
  seo: {
    title: "Business Consulting for Clinicians and Healthcare Teams",
    description:
      "One-on-one business consulting for clinicians building a practice, medspa or wellness business, and leadership support for healthcare teams. Book a call.",
  },
  hero: {
    heading: "A second set of eyes on the business you're building.",
    subhead:
      "Consulting for clinicians who are starting, structuring or scaling their own business, and for healthcare teams who need to move in one direction.",
    primary: { label: "Book a discovery call", href: "/book" },
    secondary: { label: "Not sure yet? Take the free self-check", href: "/resources/practice-ownership-readiness-quiz" },
    imageAlt: "Anita Lee writing in a journal at her office desk.",
  },
  ways: {
    heading: "Two ways to work with Anita",
    clinicians: {
      title: "For clinicians building a business",
      body: "You've done the clinical work for years. Now you're deciding how to structure a practice, medspa or wellness business, how to price it, or how to grow the one you have. Anita works with you on the decisions in front of you and the order to make them in.",
      scope: "[NEEDED: format (single session, package, monthly), length, what's included, price or \"from\" price]",
      cta: { label: "Book a discovery call", href: "/book" },
    },
    organizations: {
      title: "For healthcare organizations and teams",
      body: "For leaders and teams who need clearer priorities, stronger communication, or a facilitated session to get everyone aligned.",
      services: [
        { label: "Strategic advisory", text: "guidance for organizations working through growth, change and high-stakes decisions." },
        { label: "Team facilitation", text: "structured sessions that align stakeholders, clarify priorities and build momentum around key work." },
        { label: "Leadership support", text: "practical consulting for leaders who need insight, accountability and a trusted outside perspective." },
      ],
      scope: "[NEEDED: format, typical length, pricing approach (\"by proposal\" is fine)]",
      cta: { label: "Tell Anita about your team", href: "/contact?type=organization" },
    },
  },
  boundary: {
    heading: "What consulting covers, and what it doesn't",
    body: "Anita helps with business structure, planning, pricing, leadership and decisions. She is not your attorney, accountant or medical director. When a question depends on your state's law, your licence or your taxes, she'll help you write the question and tell you who to ask.",
  },
  sessions: {
    heading: "One-hour sessions",
    items: [
      {
        name: "Ignite and Inspire",
        body: "Sometimes you don't need another course. You need clarity, direction and fresh perspective. Ignite and Inspire is a focused brainstorming session to help entrepreneurs, visionaries and professionals refine ideas and reconnect with the vision behind their business or next move. You'll leave with practical next steps and a clearer path forward.",
        scope: "[NEEDED: price and length, confirmed]",
      },
      {
        name: "Breakthrough Blueprint",
        tagline: "Clarifying objectives · Establishing structure · Identifying barriers",
        body: "Many people are not lacking vision. They're lacking structure, clarity and a strategy to move past what keeps slowing them down. Together you clarify goals, set realistic structure, name the patterns holding you back and turn ideas into action. For anyone feeling overwhelmed, inconsistent, stuck in indecision or unsure of the next step.",
        scope: "[NEEDED: price and length, confirmed]",
      },
      {
        name: "Leadership Excellence",
        tagline: "Influence over authority",
        body: "A focused session to help leaders strengthen their influence, communicate better and lead with confidence beyond title or position. For anyone leading a team, growing into a new role, or refining how they lead.",
        scope: "[NEEDED: price and length, confirmed]",
      },
    ],
    cta: "Book this session",
    ctaNote: "[NEEDED: separate Cal.com event types and whether payment is taken at booking]",
  },
  video: {
    heading: "The 2-Client Rule That Builds a $250K Practice",
    posterAlt: "Still from Anita Lee's video \"The 2-Client Rule That Builds a $250K Practice\".",
    caption: "Watch on YouTube",
  },
  process: {
    heading: "How it starts",
    steps: [
      { lead: "Book a discovery call.", text: "Pick a time that works between shifts. [NEEDED: call length and whether it is free]" },
      { lead: "Answer a few questions.", text: "About your role, what you're building and where you are. No patient information, ever." },
      {
        lead: "Talk it through.",
        text: "You'll leave the call knowing whether consulting is the right next step, or whether the challenge, a course or a free tool fits better.",
      },
    ],
  },
  faqs: [
    {
      question: "Do you work with clinicians outside medspas?",
      answer:
        "Yes. Anita works with nurses, NPs, PAs, physicians and therapists building practices, medspas, wellness and aesthetics businesses. [NEEDED: confirm, and name any business types she doesn't take on]",
    },
    {
      question: "Can you tell me whether I can own a practice in my state?",
      answer:
        "No. That depends on your state's law and your licence, and it's a question for a healthcare attorney. Anita can help you get your questions ready so that meeting is shorter and clearer.",
    },
    { question: "Do you work remotely?", answer: "[NEEDED: remote only, in person, or both; locations served]" },
    { question: "How much does consulting cost?", answer: "[NEEDED: price or pricing approach]" },
  ],
  close: {
    heading: "Your expertise built your career. Now let's build the business.",
    cta: { label: "Book a discovery call", href: "/book" },
  },
};

/**
 * The one-hour sessions block renders only when Anita confirms they are still
 * offered and belong here (content README #30). Flip to true then.
 */
export const SHOW_ONE_HOUR_SESSIONS = false;
