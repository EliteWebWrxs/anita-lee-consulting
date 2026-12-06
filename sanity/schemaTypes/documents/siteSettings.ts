import { CogIcon } from "@sanity/icons/Cog";
import { defineArrayMember, defineField, defineType } from "sanity";

export const SITE_SETTINGS_ID = "siteSettings";

const navItem = defineArrayMember({ type: "link" });

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "general", title: "General", default: true },
    { name: "navigation", title: "Navigation" },
    { name: "footer", title: "Footer" },
    { name: "social", title: "Social" },
    { name: "seo", title: "Default SEO" },
  ],
  fields: [
    defineField({ name: "siteTitle", title: "Site name", type: "string", group: "general", validation: (r) => r.required() }),
    defineField({ name: "tagline", title: "Tagline", type: "string", group: "general" }),
    defineField({
      name: "homePage",
      title: "Home page",
      type: "reference",
      to: [{ type: "page" }],
      group: "general",
      description: "The page shown at /. It is only ever served at /, never at /home.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "contactEmail", title: "Public contact email", type: "string", group: "general", validation: (r) => r.email() }),
    defineField({
      name: "mainNavigation",
      title: "Main navigation",
      type: "array",
      group: "navigation",
      of: [navItem],
      validation: (r) => r.max(8),
    }),
    defineField({ name: "headerAction", title: "Header button", type: "link", group: "navigation" }),
    defineField({
      name: "footerColumns",
      title: "Footer link groups",
      type: "array",
      group: "footer",
      of: [
        defineArrayMember({
          name: "footerColumn",
          title: "Link group",
          type: "object",
          fields: [
            defineField({ name: "heading", title: "Heading", type: "string" }),
            defineField({ name: "links", title: "Links", type: "array", of: [navItem] }),
          ],
          preview: { select: { title: "heading" } },
        }),
      ],
    }),
    defineField({ name: "footerText", title: "Footer text", type: "text", rows: 3, group: "footer" }),
    defineField({
      name: "socialLinks",
      title: "Social profiles",
      type: "array",
      group: "social",
      description: "Turn off 'Active' to hide a profile without deleting it. Inactive profiles are never linked.",
      of: [
        defineArrayMember({
          name: "socialLink",
          title: "Social profile",
          type: "object",
          fields: [
            defineField({
              name: "platform",
              title: "Platform",
              type: "string",
              options: {
                list: ["instagram", "facebook", "linkedin", "youtube", "tiktok", "x", "pinterest", "threads"].map(
                  (value) => ({ title: value, value }),
                ),
              },
              validation: (r) => r.required(),
            }),
            defineField({
              name: "url",
              title: "Profile URL",
              type: "url",
              validation: (r) => r.required().uri({ scheme: ["https"] }),
            }),
            defineField({
              name: "active",
              title: "Active",
              type: "boolean",
              description: "Confirmed working and maintained.",
              initialValue: false,
            }),
          ],
          preview: {
            select: { title: "platform", subtitle: "url", active: "active" },
            prepare: ({ title, subtitle, active }) => ({
              title: active ? title : `${title} (inactive)`,
              subtitle,
            }),
          },
        }),
      ],
    }),
    defineField({ name: "defaultSeo", title: "Default SEO", type: "seo", group: "seo" }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
