import { DownloadIcon } from "@sanity/icons/Download";
import { defineArrayMember, defineField, defineType } from "sanity";
import { mailchimpTagField, needsReviewField, slugField } from "../fields";

/**
 * Lead magnet with its own no-navigation landing page and thank-you page.
 * Delivery files here are FREE and live in the shared dataset, so their CDN
 * URLs are public by design. Never put paid material here.
 */
export const freeResource = defineType({
  name: "freeResource",
  title: "Free resource",
  type: "document",
  icon: DownloadIcon,
  groups: [
    { name: "landing", title: "Landing page", default: true },
    { name: "signup", title: "Signup" },
    { name: "delivery", title: "Thank you and delivery" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", title: "Resource name", type: "string", group: "landing", validation: (r) => r.required() }),
    { ...slugField(), group: "landing" },
    defineField({
      name: "resourceType",
      title: "Type",
      type: "string",
      group: "landing",
      options: {
        list: [
          { title: "PDF / checklist", value: "pdf" },
          { title: "Calculator", value: "calculator" },
          { title: "Quiz", value: "quiz" },
          { title: "Email series", value: "emailSeries" },
          { title: "Other", value: "other" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "summary", title: "Card summary", type: "text", rows: 3, group: "landing", description: "Used in the resources listing." }),
    defineField({ name: "headline", title: "Landing headline", type: "string", group: "landing", validation: (r) => r.required() }),
    defineField({ name: "subheadline", title: "Landing supporting text", type: "text", rows: 3, group: "landing" }),
    defineField({
      name: "benefits",
      title: "What you get",
      type: "array",
      group: "landing",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({ name: "body", title: "Landing body", type: "richText", group: "landing" }),
    defineField({ name: "image", title: "Preview image", type: "accessibleImage", group: "landing" }),
    defineField({
      name: "testimonials",
      title: "Testimonials",
      type: "array",
      group: "landing",
      of: [defineArrayMember({ type: "reference", to: [{ type: "testimonial" }] })],
    }),
    { ...mailchimpTagField({ required: true }), group: "signup" },
    defineField({ name: "formHeading", title: "Form heading", type: "string", group: "signup" }),
    defineField({ name: "buttonLabel", title: "Button label", type: "string", group: "signup" }),
    defineField({
      name: "consentText",
      title: "Consent text under the form",
      type: "text",
      rows: 2,
      group: "signup",
      description: "Must match the privacy policy. Mark for review if unsure.",
    }),
    defineField({ name: "thankYouHeading", title: "Thank-you heading", type: "string", group: "delivery" }),
    defineField({
      name: "thankYouBody",
      title: "Thank-you message",
      type: "richText",
      group: "delivery",
      description: "Shown after signup. With double opt-in, tell people to confirm their email.",
    }),
    defineField({
      name: "deliveryMethod",
      title: "How it is delivered",
      type: "string",
      group: "delivery",
      options: {
        list: [
          { title: "File download", value: "file" },
          { title: "Page on this site (calculator, quiz)", value: "internal" },
          { title: "External link", value: "external" },
          { title: "Emails only", value: "email" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "deliveryFile",
      title: "File",
      type: "file",
      group: "delivery",
      hidden: ({ parent }) => (parent as { deliveryMethod?: string } | undefined)?.deliveryMethod !== "file",
      validation: (rule) =>
        rule.custom((value: { asset?: unknown } | undefined, context) =>
          (context.parent as { deliveryMethod?: string } | undefined)?.deliveryMethod === "file" && !value?.asset
            ? "Upload the file to deliver."
            : true,
        ),
    }),
    defineField({
      name: "deliveryPath",
      title: "Site path or link",
      type: "url",
      group: "delivery",
      description: "e.g. /resources/medspa-profit-calculator/tool, or a full https:// link.",
      hidden: ({ parent }) => {
        const method = (parent as { deliveryMethod?: string } | undefined)?.deliveryMethod;
        return method !== "internal" && method !== "external";
      },
      validation: (rule) => rule.uri({ allowRelative: true, scheme: ["https"] }),
    }),
    needsReviewField(),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
  preview: { select: { title: "title", subtitle: "resourceType", media: "image" } },
});
