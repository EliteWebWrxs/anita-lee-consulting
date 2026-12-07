import type { Fact } from "@/components/page/fact-list";
import type { Testimonial } from "@/components/page/testimonial-list";
import type { PageLink, PageSeo } from "./types";

/** About (docs/content/pages/about.md; design-spec 5.2). */
export const ABOUT: {
  seo: PageSeo;
  hero: { eyebrow: string; heading: string; body: string[]; imageAlt: string };
  facts: Fact[];
  why: { heading: string; quote: string; body: string; story: string; imageAlt: string };
  seal: { heading: string; body: string; arcs: { name: string; meaning: string }[]; line: string };
  how: { heading: string; body: string; values: string[] };
  book: { title: string; body: string; testimonials: Testimonial[]; link: string; coverAlt: string };
  inPerson: { heading: string; body: string; testimonial: Testimonial; imageAlt: string; brunchNote: string };
  close: { heading: string; body: string; primary: PageLink; secondary: PageLink; link: PageLink };
  jobTitle: string;
} = {
  seo: {
    title: "About Anita Lee | Speaker, Author, Business Consultant",
    description:
      "Anita Lee is a speaker, entrepreneur and author with three decades in healthcare. She helps clinicians start, structure and scale their own businesses.",
  },
  hero: {
    eyebrow: "Meet Anita Lee",
    heading: "There was a season when life didn't look aligned.",
    body: [
      "Anita Lee is a speaker, entrepreneur and author committed to helping others gain clarity, build stability and walk confidently in their purpose.",
      "Her work is rooted in real-life experience, practical application and a deep belief that transformation must be lived, not just learned.",
    ],
    imageAlt: "Portrait of Anita Lee in a black lace top, standing in a wooden doorway.",
  },
  facts: [
    {
      label: "What she does",
      value:
        "Helps healthcare professionals start, structure and scale their own businesses: practices, medspas, wellness and aesthetics. Speaks and consults on leadership.",
    },
    { label: "Healthcare", value: "Three decades in healthcare. [NEEDED: roles, settings, licence or credential she wants named]" },
    { label: "Business", value: "Founder, Anita Lee Consulting. [NEEDED: year founded; any practice or medspa she has owned or run]" },
    { label: "Author", value: "Grieving With Grace: You Don't Have to Be Strong Here" },
    { label: "Speaking", value: "[NEEDED: past events, audiences, organizations she has spoken for, with permission to name them]" },
    { label: "Education and credentials", value: "[NEEDED: degrees, licences, certifications. Leave the row out until supplied.]" },
    { label: "Contact", value: "info@anitaleeconsulting.com" },
  ],
  why: {
    heading: "Clinical expertise is not a business strategy.",
    quote: "Three decades in healthcare taught me something valuable: Clinical expertise is not a business strategy.",
    body: "You learned how to care for patients. But who taught you how to build a business? How to structure it, price it, staff it and lead it. That's the work Anita does with clinicians.",
    story:
      "[NEEDED: Anita's own story in 2 to 4 short paragraphs. What she saw in healthcare, why she started this work, what \"the season when life didn't look aligned\" was, if she wants to share it. Do not draft this for her.]",
    imageAlt: "Anita Lee in a red dress, smiling, in her office.",
  },
  seal: {
    heading: "What the seal means",
    body: "Align · Build · Create is around Anita's logo for a reason. It's the order she works in.",
    arcs: [
      { name: "Align", meaning: "[NEEDED: Anita's definition]" },
      { name: "Build", meaning: "[NEEDED: Anita's definition]" },
      { name: "Create", meaning: "[NEEDED: Anita's definition]" },
    ],
    line: "This isn't motivation. This is alignment.",
  },
  how: {
    heading: "Professional, thoughtful, effective.",
    body: "The work is guided by integrity, preparation and respect for each client's context. Whether she is advising a clinician, a team or a room full of professionals, the goal is insight that resonates and results that last.",
    values: ["Integrity in every engagement", "Preparation that builds confidence", "Insight that drives action"],
  },
  book: {
    title: "Grieving With Grace",
    body: "Anita is the author of Grieving With Grace: You Don't Have to Be Strong Here, a faith-informed companion for anyone living with loss. Rooted in her experience of losing her mother, it explores caregiving, family complexity, faith and learning to live again.",
    testimonials: [
      { quote: "This book is well written. It is moving, relatable and insightful. I highly recommend it.", attribution: "Phrynee, via Amazon" },
      {
        quote:
          "This book is relatable and full of wisdom and warmth. The author addresses some of the realities of grief that we don't acknowledge or allow ourselves to feel. I recommend this book to everyone. Even in your grief you can help someone else. Thank you Anita Lee for helping me!",
        attribution: "Juanita, via Amazon",
      },
    ],
    link: "[NEEDED: where to buy the book: keep a `/books/grieving-with-grace` page, link to Amazon, or neither (seo-plan 2.4)]",
    coverAlt: "Cover of Grieving With Grace: You Don't Have to Be Strong Here by Anita Lee.",
  },
  inPerson: {
    heading: "In person",
    body: "Anita also speaks at live events, including the Sundresses & Sneakers Empowerment Brunch.",
    testimonial: {
      quote: "It was very rewarding, it was a refresher, and she was honest.",
      attribution: "Brunch attendee, Sundresses & Sneakers Empowerment Brunch",
    },
    imageAlt: "Women at Anita Lee's Sundresses & Sneakers Empowerment Brunch applauding, with teal gift bags on the tables.",
    brunchNote: "[NEEDED: one line on what the brunch is and when it ran, if Anita wants it described]",
  },
  close: {
    heading: "Start the conversation.",
    body: "Building a practice, medspa or wellness business? Start with the challenge or book a call. Planning an event? See Anita's talks.",
    primary: { label: "Book a discovery call", href: "/book" },
    secondary: { label: "See speaking", href: "/speaking" },
    link: { label: "Or join the Clinician to CEO challenge", href: "/clinician-to-ceo" },
  },
  /** Person.jobTitle (seo-plan 4: "speaker, entrepreneur, and author" from her About text). */
  jobTitle: "Speaker, entrepreneur and author",
};
