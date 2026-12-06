import { defineField, defineType } from "sanity";

/** Per-document search and social sharing fields. */
export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "title",
      title: "Search title",
      type: "string",
      description: "Shown in search results and browser tabs. Falls back to the document title.",
      validation: (rule) => rule.max(60).warning("Search engines usually cut titles after about 60 characters."),
    }),
    defineField({
      name: "description",
      title: "Search description",
      type: "text",
      rows: 3,
      validation: (rule) =>
        rule.max(160).warning("Search engines usually cut descriptions after about 160 characters."),
    }),
    defineField({
      name: "image",
      title: "Social sharing image",
      type: "accessibleImage",
      description: "Used when the page is shared on social media. Recommended 1200 × 630.",
    }),
    defineField({
      name: "noIndex",
      title: "Hide from search engines",
      type: "boolean",
      description: "Adds noindex and removes the page from the sitemap.",
      initialValue: false,
    }),
  ],
});
