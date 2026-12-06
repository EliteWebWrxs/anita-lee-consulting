import { BookIcon } from "@sanity/icons/Book";
import { defineArrayMember, defineField, defineType } from "sanity";
import { mailchimpTagField, needsReviewField, slugField } from "../fields";

/**
 * Lives in the PRIVATE courses dataset with its modules and lessons, so the
 * ordered module references are real references (cross-dataset references
 * need an Enterprise plan). The public site reads ONLY the sales fields of
 * this document, server-side, with a token. See docs/sanity.md.
 */
export const course = defineType({
  name: "course",
  title: "Course",
  type: "document",
  icon: BookIcon,
  groups: [
    { name: "overview", title: "Overview", default: true },
    { name: "sales", title: "Sales page" },
    { name: "commerce", title: "Price and checkout" },
    { name: "curriculum", title: "Curriculum" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", title: "Title", type: "string", group: "overview", validation: (r) => r.required() }),
    { ...slugField({ description: "The sales page address: /courses/<slug>. Changing it after launch needs a redirect." }), group: "overview" },
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      group: "overview",
      options: {
        list: [
          { title: "Draft (hidden)", value: "draft" },
          { title: "Coming soon (sales page, no checkout)", value: "comingSoon" },
          { title: "Open for enrolment", value: "open" },
          { title: "Closed (members keep access)", value: "closed" },
        ],
        layout: "radio",
      },
      initialValue: "draft",
      validation: (r) => r.required(),
    }),
    defineField({ name: "summary", title: "Catalog summary", type: "text", rows: 3, group: "overview" }),
    defineField({ name: "image", title: "Course image", type: "accessibleImage", group: "overview" }),

    defineField({ name: "headline", title: "Sales headline", type: "string", group: "sales" }),
    defineField({ name: "subheadline", title: "Sales supporting text", type: "text", rows: 3, group: "sales" }),
    defineField({
      name: "outcomes",
      title: "What you'll be able to do",
      type: "array",
      group: "sales",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "audience",
      title: "Who it is for",
      type: "array",
      group: "sales",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "notFor",
      title: "Who it is not for",
      type: "array",
      group: "sales",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({ name: "salesBody", title: "Sales page body", type: "richText", group: "sales" }),
    defineField({
      name: "salesFaqs",
      title: "Sales page questions",
      type: "array",
      group: "sales",
      of: [
        defineArrayMember({
          name: "courseFaq",
          title: "Question",
          type: "object",
          fields: [
            defineField({ name: "question", title: "Question", type: "string", validation: (r) => r.required() }),
            defineField({ name: "answer", title: "Answer", type: "text", rows: 4, validation: (r) => r.required() }),
          ],
          preview: { select: { title: "question" } },
        }),
      ],
    }),

    defineField({
      name: "priceDisplay",
      title: "Price as shown",
      type: "string",
      group: "commerce",
      description: "Display text only, e.g. the one-time price or payment plan wording. The amount charged comes from Stripe.",
      validation: (rule) =>
        rule.custom((value: string | undefined, context) =>
          (context.document as { status?: string } | undefined)?.status === "open" && !value
            ? "Required when the course is open for enrolment."
            : true,
        ),
    }),
    defineField({
      name: "stripePriceId",
      title: "Stripe price ID",
      type: "string",
      group: "commerce",
      description: "From Stripe → Product → Pricing. Starts with price_. Must match the mode (test or live) of the site.",
      validation: (rule) =>
        rule.custom((value: string | undefined, context) => {
          if (value && !/^price_[A-Za-z0-9]+$/.test(value)) return "Must look like price_ABC123.";
          return (context.document as { status?: string } | undefined)?.status === "open" && !value
            ? "Required when the course is open for enrolment."
            : true;
        }),
    }),
    { ...mailchimpTagField({ description: "Tag applied to buyers in Mailchimp (by the verified Stripe webhook)." }), group: "commerce" },

    defineField({
      name: "modules",
      title: "Modules (in order)",
      type: "array",
      group: "curriculum",
      description: "Drag to reorder.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "module" }] })],
      validation: (rule) => rule.unique(),
    }),
    needsReviewField(),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
  preview: { select: { title: "title", subtitle: "status", media: "image" } },
});
