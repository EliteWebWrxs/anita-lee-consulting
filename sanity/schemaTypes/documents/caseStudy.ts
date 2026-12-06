import { CaseIcon } from "@sanity/icons/Case";
import { defineField, defineType } from "sanity";
import { needsReviewField, permissionToPublishField, slugField } from "../fields";

export const caseStudy = defineType({
  name: "caseStudy",
  title: "Case study",
  type: "document",
  icon: CaseIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "permission", title: "Permission" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", title: "Title", type: "string", group: "content", validation: (r) => r.required() }),
    { ...slugField(), group: "content" },
    defineField({
      name: "clientDescription",
      title: "Client",
      type: "string",
      group: "content",
      description: "Name, or an anonymised description if the client prefers (e.g. 'NP-owned medspa, Texas').",
      validation: (r) => r.required(),
    }),
    defineField({ name: "summary", title: "Summary", type: "text", rows: 3, group: "content" }),
    defineField({ name: "image", title: "Image", type: "accessibleImage", group: "content" }),
    defineField({ name: "challenge", title: "Starting point", type: "richText", group: "content" }),
    defineField({ name: "approach", title: "What we did", type: "richText", group: "content" }),
    defineField({
      name: "results",
      title: "Results",
      type: "richText",
      group: "content",
      description: "Only results the client has confirmed and agreed to share.",
    }),
    defineField({
      name: "testimonial",
      title: "Testimonial",
      type: "reference",
      to: [{ type: "testimonial" }],
      group: "content",
    }),
    { ...permissionToPublishField(), group: "permission" },
    defineField({ name: "permissionNotes", title: "Internal notes", type: "text", rows: 3, group: "permission" }),
    needsReviewField(),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
  preview: { select: { title: "title", subtitle: "clientDescription", media: "image" } },
});
