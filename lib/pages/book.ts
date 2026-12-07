import type { PageLink, PageSeo } from "./types";

/** Book a call (docs/content/pages/book.md; design-spec 5.8). */
export const BOOK: {
  seo: PageSeo;
  hero: { heading: string; subhead: string; cost: string; expect: { heading: string; items: string[] }; imageAlt: string };
  speaking: PageLink & { lead: string };
  confirmed: { heading: string; body: string; wait: string; primary: PageLink; home: PageLink };
} = {
  seo: {
    title: "Book a Discovery Call | Anita Lee Consulting",
    description:
      "Book a discovery call with Anita Lee to talk about the practice, medspa or wellness business you're building, and the right next step for you.",
  },
  hero: {
    heading: "Book a discovery call",
    subhead: "A [NEEDED: length, e.g. 30-minute] call about the business you're building and what would help most right now.",
    cost: "[NEEDED: free or paid; if free, add \"No cost.\"]",
    expect: {
      heading: "What to expect",
      items: [
        "Pick a time below. You'll get a confirmation and a reminder by email.",
        "Answer a few questions about your role and your business. It takes about two minutes.",
        "On the call, Anita listens, asks questions and tells you honestly which next step fits: consulting, the challenge, a course or a free tool. [NEEDED: Anita to confirm this is how her discovery calls run]",
      ],
    },
    imageAlt: "Portrait of Anita Lee in a black lace top, standing in a wooden doorway.",
  },
  speaking: { lead: "Booking for a speaking engagement?", label: "Use the speaking form instead.", href: "/speaking#inquiry" },
  confirmed: {
    heading: "You're booked.",
    body: "Your confirmation and calendar invite are in your inbox. If you don't see them in a few minutes, check spam or promotions.",
    wait: "Take the free self-check before the call. It gives Anita a head start, and you a clearer picture of where you are.",
    primary: { label: "Take the self-check", href: "/resources/practice-ownership-readiness-quiz" },
    home: { label: "Back to home", href: "/" },
  },
};
