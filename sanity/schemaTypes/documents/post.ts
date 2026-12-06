import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { defineArrayMember, defineField, defineType } from "sanity";
import { needsReviewField, slugField } from "../fields";

export const post = defineType({
  name: "post",
  title: "Article",
  type: "document",
  icon: DocumentTextIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", title: "Title", type: "string", group: "content", validation: (r) => r.required() }),
    { ...slugField(), group: "content" },
    defineField({
      name: "publishedAt",
      title: "Published date",
      type: "datetime",
      group: "content",
      validation: (r) => r.required(),
    }),
    defineField({ name: "author", title: "Author", type: "reference", to: [{ type: "author" }], group: "content", validation: (r) => r.required() }),
    defineField({
      name: "categories",
      title: "Categories",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "reference", to: [{ type: "category" }] })],
    }),
    defineField({
      name: "excerpt",
      title: "Summary",
      type: "text",
      rows: 3,
      group: "content",
      validation: (r) => r.max(300),
    }),
    defineField({ name: "mainImage", title: "Main image", type: "accessibleImage", group: "content" }),
    defineField({ name: "body", title: "Body", type: "richText", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "relatedResource",
      title: "Free resource offered in this article",
      type: "reference",
      to: [{ type: "freeResource" }],
      group: "content",
      description: "Shows a signup for this resource in the article.",
    }),
    needsReviewField(),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
  orderings: [{ title: "Newest first", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "publishedAt", media: "mainImage" } },
});
