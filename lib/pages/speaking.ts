import type { Testimonial } from "@/components/page/testimonial-list";
import type { PageLink, PageSeo } from "./types";

export type Talk = { name: string; tagline: string; audience: string; formats: string; takeaways: string; length: string };

/** Speaking (docs/content/pages/speaking.md; design-spec 5.6). */
export const SPEAKING: {
  seo: PageSeo;
  hero: { eyebrow: string; heading: string; headingNote: string; subhead: string; primary: PageLink; oneSheet: string; imageAlt: string };
  formats: { heading: string; items: { label: string; text: string }[]; logistics: string };
  talks: { heading: string; items: Talk[]; note: string };
  watch: { heading: string; caption: string; note: string };
  event: { heading: string; testimonial: Testimonial; audienceAlt: string; qaAlt: string; pastEvents: string };
  inquiry: { heading: string; intro: string; reply: string; detailAlt: string; credit: string };
  close: { heading: string; body: string; link: PageLink };
} = {
  seo: {
    title: "Healthcare Leadership Speaker | Anita Lee",
    description:
      "Keynotes, workshops and executive sessions from Anita Lee for healthcare teams, conferences and leadership events. Request availability for your date.",
  },
  hero: {
    eyebrow: "Speaking",
    heading: "Talks for healthcare teams and the leaders who run them.",
    headingNote: "[NEEDED: Anita to approve the H1]",
    subhead:
      "Anita Lee brings three decades in healthcare and a clear, practical voice to conferences, leadership teams and professional events. Each talk is shaped around your audience, your goals and your format.",
    primary: { label: "Check availability", href: "#inquiry" },
    oneSheet: "[NEEDED: one-sheet PDF; hide the link until it exists]",
    imageAlt: "Anita Lee holding a microphone toward the camera.",
  },
  formats: {
    heading: "Formats",
    items: [
      { label: "Keynote", text: "a talk for conferences, summits and leadership events." },
      { label: "Workshop", text: "an interactive session that helps a team turn ideas into practical frameworks and stronger alignment." },
      { label: "Executive session", text: "a focused presentation and facilitated discussion for boards, leadership teams and internal events." },
    ],
    logistics: "[NEEDED: typical lengths per format, whether she travels and from where, fee approach (\"on request\" is fine)]",
  },
  talks: {
    heading: "Talks",
    items: [
      {
        name: "Ignite and Inspire",
        tagline: "[NEEDED: one-line tagline; the site has none for this session]",
        audience: "[NEEDED: audience]",
        formats: "[NEEDED: keynote / workshop / executive session]",
        takeaways: "[NEEDED: 2 to 3 takeaways]",
        length: "[NEEDED: length]",
      },
      {
        name: "Breakthrough Blueprint",
        tagline: "Clarifying objectives · Establishing structure · Identifying barriers",
        audience: "[NEEDED: audience]",
        formats: "[NEEDED: formats]",
        takeaways: "[NEEDED: 2 to 3 takeaways]",
        length: "[NEEDED: length]",
      },
      {
        name: "Leadership Excellence",
        tagline: "Influence over authority",
        audience: "[NEEDED: audience]",
        formats: "[NEEDED: formats]",
        takeaways: "[NEEDED: 2 to 3 takeaways]",
        length: "[NEEDED: length]",
      },
    ],
    note: "[NEEDED: confirm these three are event talks as well as (or instead of) the 1-hour one-on-one sessions they are on the current site]",
  },
  watch: {
    heading: "See Anita speak",
    caption: "From Anita's YouTube channel",
    note: "[NEEDED: demo or event video]",
  },
  event: {
    heading: "From a recent event",
    testimonial: {
      quote: "It was very rewarding, it was a refresher, and she was honest.",
      attribution: "Brunch attendee, Sundresses & Sneakers Empowerment Brunch",
    },
    audienceAlt: "Women at Anita Lee's Sundresses & Sneakers Empowerment Brunch applauding, teal gift bags on the tables.",
    qaAlt: "Anita Lee seated with a microphone, laughing during a Q&A.",
    pastEvents: "[NEEDED: past events and organizers: names, dates and permission to list them]",
  },
  inquiry: {
    heading: "Check availability",
    intro: "Tell Anita about your event.",
    reply: "She'll reply within [NEEDED: reply time, e.g. 2 business days].",
    detailAlt: "Anita Lee's hand holding a handheld microphone.",
    credit: "Photo: Mir Salgado Photography [NEEDED: confirm spelling and preferred credit]",
  },
  close: {
    heading: "Planning something for clinicians who want to own a business?",
    // "Groups welcome." waits for Anita to confirm group registrations (README #19).
    body: "Anita also runs the Clinician to CEO challenge. [NEEDED: confirm group registrations are offered, then add \"Groups welcome.\"]",
    link: { label: "See the challenge", href: "/clinician-to-ceo" },
  },
};
