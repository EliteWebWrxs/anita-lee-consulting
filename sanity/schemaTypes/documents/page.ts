import { DocumentIcon } from "@sanity/icons/Document";
import { defineField, defineType } from "sanity";
import { RESERVED_PAGE_SLUGS } from "../../../lib/routes";
import { needsReviewField } from "../fields";
import { pageSectionMembers } from "../sections";

const reserved: readonly string[] = RESERVED_PAGE_SLUGS;

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  icon: DocumentIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", title: "Title", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "URL slug",
      type: "slug",
      group: "content",
      description:
        "The page address, e.g. about → /about. The home page is chosen in Site settings and has no slug of its own.",
      options: { source: "title", maxLength: 96 },
      validation: (rule) =>
        rule.required().custom((value: { current?: string } | undefined) => {
          const slug = value?.current;
          if (slug && reserved.includes(slug)) return `"${slug}" is reserved by the site. Choose another slug.`;
          return true;
        }),
    }),
    defineField({
      name: "hideNavigation",
      title: "Hide site navigation",
      type: "boolean",
      group: "content",
      description: "For focused landing pages with a single action.",
      initialValue: false,
    }),
    defineField({
      name: "sections",
      title: "Sections",
      type: "array",
      group: "content",
      of: pageSectionMembers,
    }),
    defineField({
      name: "home",
      title: "Home page content",
      type: "homeContent",
      group: "content",
      description: "Only used when this page is the home page (Site settings). Empty sections use the approved copy in code.",
      options: { collapsible: true, collapsed: true },
    }),
    needsReviewField(),
    defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" }),
  ],
  preview: { select: { title: "title", slug: "slug.current" }, prepare: ({ title, slug }) => ({ title, subtitle: slug ? `/${slug}` : "" }) },
});
