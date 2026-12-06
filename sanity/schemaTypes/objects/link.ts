import { LinkIcon } from "@sanity/icons/Link";
import { defineField, defineType } from "sanity";

/**
 * A labelled link. `href` takes a site path (/about) or a full URL, so the
 * same type works in both datasets (cross-dataset references are not
 * available on non-Enterprise plans).
 */
export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  icon: LinkIcon,
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "href",
      title: "Address",
      type: "url",
      description: "A site path like /about, or a full address like https://…",
      validation: (rule) =>
        rule.required().uri({ allowRelative: true, scheme: ["http", "https", "mailto", "tel"] }),
    }),
    defineField({
      name: "openInNewTab",
      title: "Open in a new tab",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: { select: { title: "label", subtitle: "href" } },
});
