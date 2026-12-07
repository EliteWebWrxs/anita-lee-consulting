import type { PageLink, PageSeo } from "./types";

/** Contact (docs/content/pages/contact.md; design-spec 5.9). */
export const CONTACT: {
  seo: PageSeo;
  hero: { heading: string; subhead: string; reply: string; imageAlt: string };
  routes: { heading: string; items: { lead: string; link: PageLink; text?: string }[] };
  direct: { heading: string; email: string; phone: PageLink; youtube: { label: string; href: string }; instagram: { label: string; href: string }; social: string };
} = {
  seo: {
    title: "Contact Anita Lee Consulting",
    description:
      "Questions about the challenge, a course, consulting or speaking? Send Anita Lee a message or email info@anitaleeconsulting.com.",
  },
  hero: {
    heading: "Contact Anita",
    subhead: "We would love to hear from you.",
    reply: "Send a message below and Anita will reply within [NEEDED: reply time].",
    imageAlt: "Anita Lee writing in a journal at her desk.",
  },
  routes: {
    heading: "Quick routes",
    items: [
      { lead: "Want to talk about your business?", link: { label: "Book a discovery call", href: "/book" } },
      { lead: "Booking a speaker?", link: { label: "Use the speaking form", href: "/speaking#inquiry" } },
      {
        lead: "Can't get into your course?",
        text: "Sign in with the email you used to buy, or use the link in your access email.",
        link: { label: "Sign in", href: "/sign-in" },
      },
    ],
  },
  direct: {
    heading: "Direct",
    email: "info@anitaleeconsulting.com",
    phone: { label: "Call Anita", href: "tel:+16562643331" },
    youtube: { label: "youtube.com/@anitaleeconsulting", href: "https://www.youtube.com/@anitaleeconsulting" },
    instagram: { label: "@anitalee_consulting", href: "https://www.instagram.com/anitalee_consulting/" },
    social: "[NEEDED: live Facebook and LinkedIn URLs; show none that aren't live]",
  },
};
