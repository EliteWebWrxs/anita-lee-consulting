import { defineArrayMember, defineField, defineType } from "sanity";
import { mailchimpTagField } from "../fields";

/**
 * Flexible page sections. Each section describes CONTENT and PURPOSE only.
 * There are deliberately no colour, layout, alignment or theme options: the
 * front end decides presentation from the section type.
 */

const headingField = (required = false) =>
  defineField({
    name: "heading",
    title: "Heading",
    type: "string",
    validation: (rule) => (required ? rule.required() : rule),
  });

const introField = () =>
  defineField({ name: "intro", title: "Introduction", type: "text", rows: 3 });

export const heroSection = defineType({
  name: "heroSection",
  title: "Opening section",
  type: "object",
  fields: [
    defineField({ name: "eyebrow", title: "Small label above heading", type: "string" }),
    headingField(true),
    defineField({ name: "subheading", title: "Supporting text", type: "text", rows: 3 }),
    defineField({ name: "image", title: "Image", type: "accessibleImage" }),
    defineField({
      name: "actions",
      title: "Buttons",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.max(2),
    }),
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title, subtitle: "Opening section" }) },
});

export const textSection = defineType({
  name: "textSection",
  title: "Text",
  type: "object",
  fields: [headingField(), defineField({ name: "body", title: "Body", type: "richText" })],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title ?? "Text", subtitle: "Text" }) },
});

export const mediaTextSection = defineType({
  name: "mediaTextSection",
  title: "Image with text",
  type: "object",
  fields: [
    headingField(),
    defineField({ name: "body", title: "Body", type: "richText" }),
    defineField({
      name: "image",
      title: "Image",
      type: "accessibleImage",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "action", title: "Button", type: "link" }),
  ],
  preview: {
    select: { title: "heading", media: "image" },
    prepare: ({ title, media }) => ({ title: title ?? "Image with text", subtitle: "Image with text", media }),
  },
});

export const offerListSection = defineType({
  name: "offerListSection",
  title: "Offers",
  type: "object",
  description: "Lists ways to work with Anita (consulting, challenge, courses, speaking).",
  fields: [
    headingField(),
    introField(),
    defineField({
      name: "offers",
      title: "Offers",
      type: "array",
      of: [
        defineArrayMember({
          name: "offer",
          title: "Offer",
          type: "object",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "summary", title: "Summary", type: "text", rows: 3 }),
            defineField({ name: "audience", title: "Who it is for", type: "string" }),
            defineField({ name: "action", title: "Button", type: "link" }),
          ],
        }),
      ],
    }),
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title ?? "Offers", subtitle: "Offers" }) },
});

export const stepsSection = defineType({
  name: "stepsSection",
  title: "Steps",
  type: "object",
  description: "An ordered process, for example Align, Build, Create.",
  fields: [
    headingField(),
    introField(),
    defineField({
      name: "steps",
      title: "Steps",
      type: "array",
      of: [
        defineArrayMember({
          name: "step",
          title: "Step",
          type: "object",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "body", title: "Description", type: "text", rows: 3 }),
          ],
        }),
      ],
    }),
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title ?? "Steps", subtitle: "Steps" }) },
});

export const testimonialListSection = defineType({
  name: "testimonialListSection",
  title: "Testimonials",
  type: "object",
  fields: [
    headingField(),
    defineField({
      name: "testimonials",
      title: "Testimonials",
      type: "array",
      description: "Only testimonials with permission to publish will appear.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "testimonial" }] })],
    }),
  ],
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title: title ?? "Testimonials", subtitle: "Testimonials" }),
  },
});

export const caseStudyListSection = defineType({
  name: "caseStudyListSection",
  title: "Case studies",
  type: "object",
  fields: [
    headingField(),
    introField(),
    defineField({
      name: "caseStudies",
      title: "Case studies",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "caseStudy" }] })],
    }),
  ],
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title: title ?? "Case studies", subtitle: "Case studies" }),
  },
});

export const faqListSection = defineType({
  name: "faqListSection",
  title: "Questions and answers",
  type: "object",
  fields: [
    headingField(),
    defineField({
      name: "faqs",
      title: "Questions",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "faq" }] })],
    }),
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title ?? "FAQs", subtitle: "FAQs" }) },
});

export const speakingTopicListSection = defineType({
  name: "speakingTopicListSection",
  title: "Speaking topics",
  type: "object",
  fields: [
    headingField(),
    introField(),
    defineField({
      name: "topics",
      title: "Topics",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "speakingTopic" }] })],
    }),
  ],
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title: title ?? "Speaking topics", subtitle: "Speaking topics" }),
  },
});

export const eventListSection = defineType({
  name: "eventListSection",
  title: "Events",
  type: "object",
  description: "Shows upcoming events automatically, filtered by type.",
  fields: [
    headingField(),
    defineField({
      name: "eventType",
      title: "Event type",
      type: "string",
      options: {
        list: [
          { title: "All", value: "all" },
          { title: "Speaking engagements", value: "speaking" },
          { title: "Challenges", value: "challenge" },
          { title: "Webinars and workshops", value: "webinar" },
        ],
      },
      initialValue: "all",
    }),
    defineField({ name: "limit", title: "How many to show", type: "number", initialValue: 3, validation: (r) => r.min(1).max(12) }),
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title ?? "Events", subtitle: "Events" }) },
});

export const postListSection = defineType({
  name: "postListSection",
  title: "Latest articles",
  type: "object",
  fields: [
    headingField(),
    defineField({
      name: "category",
      title: "Only from category",
      type: "reference",
      to: [{ type: "category" }],
    }),
    defineField({ name: "limit", title: "How many to show", type: "number", initialValue: 3, validation: (r) => r.min(1).max(12) }),
  ],
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title: title ?? "Latest articles", subtitle: "Latest articles" }),
  },
});

export const signupSection = defineType({
  name: "signupSection",
  title: "Email signup",
  type: "object",
  fields: [
    headingField(true),
    introField(),
    defineField({
      name: "resource",
      title: "Free resource offered",
      type: "reference",
      to: [{ type: "freeResource" }],
      description: "If set, the signup uses this resource's Mailchimp tag and delivery.",
    }),
    mailchimpTagField({ description: "Used when no free resource is selected." }),
    defineField({ name: "buttonLabel", title: "Button label", type: "string" }),
  ],
  validation: (rule) =>
    rule.custom((value: { resource?: unknown; mailchimpTag?: string } | undefined) =>
      value && !value.resource && !value.mailchimpTag
        ? "Choose a free resource or enter a Mailchimp tag so signups are tagged."
        : true,
    ),
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title, subtitle: "Email signup" }) },
});

export const bookingSection = defineType({
  name: "bookingSection",
  title: "Book a call",
  type: "object",
  description: "Embeds the booking calendar (provider configured by the developer).",
  fields: [
    headingField(true),
    introField(),
    defineField({
      name: "eventSlug",
      title: "Booking event identifier",
      type: "string",
      description: "The event type in the booking tool, for example discovery-call.",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title, subtitle: "Book a call" }) },
});

export const callToActionSection = defineType({
  name: "callToActionSection",
  title: "Call to action",
  type: "object",
  fields: [
    headingField(true),
    defineField({ name: "body", title: "Supporting text", type: "text", rows: 3 }),
    defineField({ name: "action", title: "Button", type: "link", validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title, subtitle: "Call to action" }) },
});

export const pageSectionTypes = [
  heroSection,
  textSection,
  mediaTextSection,
  offerListSection,
  stepsSection,
  testimonialListSection,
  caseStudyListSection,
  faqListSection,
  speakingTopicListSection,
  eventListSection,
  postListSection,
  signupSection,
  bookingSection,
  callToActionSection,
];

/** Array member list for `page.sections`. */
export const pageSectionMembers = pageSectionTypes.map((t) => defineArrayMember({ type: t.name }));
