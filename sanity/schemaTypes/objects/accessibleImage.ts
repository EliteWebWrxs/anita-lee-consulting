import { ImageIcon } from "@sanity/icons/Image";
import { defineField, defineType } from "sanity";
import { validateAltText } from "../validation";

/**
 * Image with required alt text. Use this instead of the plain `image` type
 * everywhere: missing alt text is a known problem on the current site.
 */
export const accessibleImage = defineType({
  name: "accessibleImage",
  title: "Image",
  type: "image",
  icon: ImageIcon,
  options: { hotspot: true },
  fields: [
    defineField({
      name: "decorative",
      title: "Decorative only",
      type: "boolean",
      description:
        "Turn on only if the image adds no information (a texture or divider). Screen readers will skip it.",
      initialValue: false,
    }),
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description:
        "Describe what the image shows, as you would to someone who cannot see it. Required unless the image is decorative.",
      hidden: ({ parent }) => Boolean((parent as { decorative?: boolean } | undefined)?.decorative),
      validation: (rule) =>
        rule.custom((alt: string | undefined, context) => {
          const parent = context.parent as { asset?: unknown; decorative?: boolean } | undefined;
          return validateAltText(alt, Boolean(parent?.asset), Boolean(parent?.decorative));
        }),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
      description: "Optional visible caption.",
    }),
  ],
});
