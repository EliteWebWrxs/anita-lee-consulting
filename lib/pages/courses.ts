import type { Faq } from "@/components/page/faq-list";
import type { PageLink, PageSeo } from "./types";

/** Courses catalog (docs/content/pages/courses.md; design-spec 5.5). Courses themselves come from Sanity. */
export const COURSES_INDEX: {
  seo: PageSeo;
  hero: { heading: string; subhead: string };
  card: { button: string; badges: { open: string; comingSoon: string; closed: string }; imageAlt: (name: string) => string };
  empty: { heading: string; body: string; primary: PageLink; secondary: PageLink };
  notSure: { heading: string; body: string; cta: PageLink };
  footerNote: string;
} = {
  seo: {
    title: "Courses for Clinicians Building a Business",
    description:
      "Self-paced courses from Anita Lee for nurses, NPs, PAs, physicians and therapists starting or growing a practice, medspa or wellness business.",
  },
  hero: {
    heading: "Courses for clinicians building a business",
    subhead:
      "The business side of owning a practice, taught by Anita Lee. Built to open on your phone between shifts and pick up where you left off.",
  },
  card: {
    button: "See what's inside",
    badges: { open: "Open now", comingSoon: "Opens [NEEDED: opening date field on the course]", closed: "Closed. Join the list for the next opening." },
    imageAlt: (name) => `Cover for the course ${name}`,
  },
  empty: {
    heading: "The first course is on its way.",
    body: "While it's being built, start with the 5-day Clinician to CEO challenge, or get the free startup checklist and we'll email you when enrollment opens.",
    primary: { label: "See the challenge", href: "/clinician-to-ceo" },
    secondary: { label: "Email me the checklist", href: "/resources/clinician-to-ceo-startup-checklist" },
  },
  notSure: {
    heading: "Not sure where to start?",
    body: "Take the free self-check. It shows your stage and the area to work on first, then points you to the right next step.",
    cta: { label: "Take the self-check", href: "/resources/practice-ownership-readiness-quiz" },
  },
  footerNote: "Courses are business education, not legal, financial, tax or clinical advice.",
};

/** Fixed lines of the course sales template (docs/content/pages/course-sales-template.md). Per-course slots come from Sanity. */
export const COURSE_TEMPLATE = {
  eyebrow: "Course",
  enroll: (price: string | null) => (price ? `Enroll now (${price})` : "Enroll now"),
  seeInside: "See what's inside ↓",
  forHeading: "This course is for you if",
  notForHeading: "It's not for you if",
  notForStandard: "You need advice on what your state allows. That's a question for a healthcare attorney.",
  outcomesHeading: "By the end, you'll be able to",
  outlineHeading: "What's inside",
  howYoullLearn: [
    "Short lessons you can watch or read on your phone.",
    "Your place is saved, so you can stop mid-lesson and resume later.",
    "Downloads open on any device.",
    "Access: [NEEDED: lifetime / N months / while enrolled]",
  ],
  teacher: {
    heading: "Taught by Anita Lee",
    body: "Anita Lee is a speaker, entrepreneur and author with three decades in healthcare.",
    credentials: "[NEEDED: one or two credentials relevant to this course]",
    link: { label: "More about Anita", href: "/about" },
    imageAlt: "Portrait of Anita Lee in a black lace top, standing in a wooden doorway.",
  },
  priceHeading: (name: string) => `Enroll in ${name}`,
  priceNeeded: "[NEEDED: price display]",
  secure: "Secure checkout with Stripe. Your access email arrives as soon as payment clears.",
  refund: "[NEEDED: refund terms in one sentence]",
  closed: { body: "Enrollment is closed right now. Get the free startup checklist and you'll hear when it opens.", button: "Tell me when it opens" },
  already: { label: "Already enrolled? Go to the course", href: (slug: string) => `/members/courses/${slug}` },
  standardFaqs: [
    { question: "How long do I have access?", answer: "[NEEDED: access period]" },
    { question: "Is there a payment plan?", answer: "[NEEDED: payment plan]" },
    { question: "What if it isn't right for me?", answer: "[NEEDED: refund terms]" },
    { question: "Does this course give CE credit?", answer: "[NEEDED: default answer \"No.\" unless an accredited provider has approved it]" },
    {
      question: "Will it tell me whether I can own a practice in my state?",
      answer: "No. Rules differ by state and by licence. The course covers the business side; a healthcare attorney answers what your state allows.",
    },
    {
      question: "I bought it with a different email. How do I get in?",
      answer: "Your access email has a link to add the course to the account you already use. If you can't find it, email info@anitaleeconsulting.com.",
    },
    { question: "Can I watch on my phone?", answer: "Yes. Lessons are built for phones first, and your place is saved." },
  ] satisfies Faq[],
  closeHeading: "[NEEDED: closing two-beat line in Anita's voice]",
  closeSecondary: { label: "Questions? Book a discovery call", href: "/book" },
  disclaimer:
    "This course is business education. It is not legal, financial, tax, licensing or clinical advice, and it does not promise any income or business result. Rules on ownership, supervision and scope differ by state and by licence; talk to a qualified healthcare attorney and accountant before you act.",
};
