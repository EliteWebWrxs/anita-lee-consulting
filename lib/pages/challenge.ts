import type { Faq } from "@/components/page/faq-list";
import type { PageLink, PageSeo } from "./types";

export type Seat = {
  tier: "ga" | "vip";
  name: string;
  price: string;
  rows: { label: string; included: boolean | null }[];
  note?: string;
  button: string;
};

/** Clinician to CEO (docs/content/pages/clinician-to-ceo.md; design-spec 5.4). Prices confirmed 2026-12-06. */
export const CHALLENGE: {
  seo: PageSeo;
  hero: { eyebrow: string; heading: string; subhead: string; facts: string[]; primary: PageLink; secondary: PageLink; imageAlt: string };
  why: { heading: string; quote: string; attribution: string; line: string };
  forYou: { heading: string; items: string[] };
  notForYou: { heading: string; items: string[] };
  days: { heading: string; intro: string; rows: { label: string; focus: string; takeaway: string }[]; logistics: string };
  join: { heading: string; seats: Seat[]; extraRow: string; secure: string; refund: string; unavailable: string };
  need: { heading: string; items: string[] };
  host: { heading: string; body: string; credentials: string; link: PageLink; imageAlt: string };
  faqs: Faq[];
  close: { heading: string; body: string };
  disclaimer: string;
} = {
  seo: {
    title: "Clinician to CEO: The MedSpa Profit Plan Challenge",
    description:
      "A 5-day challenge for healthcare professionals starting, structuring or scaling a medspa, wellness or aesthetics business. General Admission $97, VIP $197.",
  },
  hero: {
    eyebrow: "From Clinician to CEO: The 5-Day MedSpa Profit Plan Challenge",
    heading: "You learned how to care for patients. Who taught you how to build a business?",
    subhead:
      "Five days on business structure, financial clarity and the strategic decisions that turn clinical expertise into a sustainable business.",
    facts: ["[NEEDED: dates and time zone]", "[NEEDED: format and platform]", "From $97"],
    primary: { label: "Save my seat", href: "#join" },
    secondary: { label: "Questions first? Book a discovery call", href: "/book" },
    imageAlt: "Anita Lee at her desk in front of a teal wall, with a podcast microphone.",
  },
  why: {
    heading: "Clinical expertise is not a business strategy.",
    quote:
      "Three decades in healthcare taught me something valuable: Clinical expertise is not a business strategy. That's why I created From Clinician to CEO: The 5-Day MedSpa Profit Plan Challenge.",
    attribution: "Anita Lee",
    line: "Opening a medspa is one thing. Building one that thrives is another.",
  },
  forYou: {
    heading: "This is for you if",
    items: [
      "You're a nurse, NP, PA, physician or other healthcare professional who wants to start, structure or scale a medspa, wellness or aesthetics business.",
      "You have the clinical skill and want the business side to catch up.",
      "You're tired of collecting ideas and ready to make one decision and move.",
    ],
  },
  notForYou: {
    heading: "This isn't for you if",
    items: [
      "You're looking for clinical or injector training. This challenge is about the business. [NEEDED: confirm no clinical technique is taught]",
      "You want someone to tell you what your state allows. That's a question for a healthcare attorney; the challenge helps you know what to ask.",
      "You're looking for a guaranteed income figure. Nobody honest can give you one.",
    ],
  },
  days: {
    heading: "Five days. One decision to move forward.",
    intro:
      "Over five days you'll identify what's keeping you stuck, clarify where you're going, cut out distractions, and begin building the structure and systems needed to move from clinician thinking to CEO leadership.",
    rows: [1, 2, 3, 4, 5].map((n) => ({
      label: `Day ${n}`,
      focus: `[NEEDED: Day ${n} title]`,
      takeaway: n === 1 ? "[NEEDED: one concrete takeaway]" : "[NEEDED]",
    })),
    logistics: "[NEEDED: session length each day, live times, whether replays are available and for how long, any workbook]",
  },
  join: {
    heading: "Two ways to join",
    seats: [
      {
        tier: "ga",
        name: "General Admission",
        price: "$97",
        rows: [
          { label: "The 5-day challenge", included: true },
          { label: "Live Q&A with Anita", included: false },
        ],
        button: "Save my GA seat ($97)",
      },
      {
        tier: "vip",
        name: "VIP",
        price: "$197",
        rows: [
          { label: "The 5-day challenge", included: true },
          { label: "Live Q&A with Anita", included: true },
        ],
        note: "Live Q&A: [NEEDED: how many sessions, how long, when]",
        button: "Save my VIP seat ($197)",
      },
    ],
    extraRow: "[NEEDED: other inclusions, e.g. replays, workbook]",
    secure: "Secure checkout with Stripe. You'll get an email with your access details as soon as your payment clears.",
    refund: "[NEEDED: refund terms for the challenge, e.g. full refund until a set date, or no refunds after Day 1. Link to `/refund-policy`.]",
    unavailable:
      "Checkout is unavailable right now. Please try again in a few minutes, or email info@anitaleeconsulting.com and we'll help you register.",
  },
  need: {
    heading: "What you'll need",
    items: ["About [NEEDED: minutes per day] each day", "[NEEDED: Zoom / browser / app]", "An honest look at where you are. Bring your questions."],
  },
  host: {
    heading: "Your host, Anita Lee",
    body: "Anita Lee is a speaker, entrepreneur and author with three decades in healthcare. She helps clinicians gain clarity, build structure and move forward with intention.",
    credentials: "[NEEDED: credentials she wants listed here]",
    link: { label: "More about Anita", href: "/about" },
    imageAlt: "Anita Lee smiling, seated with a microphone.",
  },
  faqs: [
    { question: "When is the challenge?", answer: "[NEEDED: dates, start time, time zone]" },
    { question: "What if I miss a day?", answer: "[NEEDED: replay policy]" },
    { question: "Is this live or recorded?", answer: "[NEEDED: live or recorded]" },
    {
      question: "What's the difference between GA and VIP?",
      answer:
        "Both include the full 5-day challenge. VIP adds live Q&A with Anita, so you can bring your own questions. [NEEDED: confirm any other differences]",
    },
    {
      question: "I haven't decided if I want to open a business. Is this too early?",
      answer:
        "No. The challenge is built for people who want to start, structure or scale. If you're earlier than that, the free self-check is a good first step.",
      link: { label: "Take the self-check", href: "/resources/practice-ownership-readiness-quiz" },
    },
    {
      question: "Will this tell me if I can own a medspa in my state?",
      answer:
        "No. Ownership, supervision and medical director rules differ by state and by licence. The challenge covers the business side and helps you prepare your questions for a healthcare attorney.",
    },
    {
      question: "Is this CE-accredited?",
      answer:
        "[NEEDED: assume no unless an accredited provider has approved it; if no, answer \"No, this challenge does not offer continuing education credit.\"]",
    },
    { question: "Can I get a refund?", answer: "[NEEDED: refund terms]" },
    {
      question: "I paid with a different email than my account. What happens?",
      answer: "Your access email includes a link to add the purchase to the account you already have.",
    },
  ],
  close: { heading: "You help patients. Now build legacy.", body: "Your expertise built your career. Now let's build the business." },
  disclaimer:
    "The Clinician to CEO challenge is business education. It is not legal, financial, tax, licensing or clinical advice. Rules on who can own and run a medspa or health business differ by state and by licence; talk to a qualified healthcare attorney and accountant before you make decisions. No specific income or business result is promised.",
};
