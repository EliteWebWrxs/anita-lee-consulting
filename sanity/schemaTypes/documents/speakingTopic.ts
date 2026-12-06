import { BulbOutlineIcon } from "@sanity/icons/BulbOutline";
import { defineArrayMember, defineField, defineType } from "sanity";
import { slugField } from "../fields";

export const speakingTopic = defineType({
  name: "speakingTopic",
  title: "Speaking topic",
  type: "document",
  icon: BulbOutlineIcon,
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "summary", title: "Summary", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({
      name: "takeaways",
      title: "Audience takeaways",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "formats",
      title: "Formats",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: {
        list: [
          { title: "Keynote", value: "keynote" },
          { title: "Workshop", value: "workshop" },
          { title: "Panel", value: "panel" },
          { title: "Virtual", value: "virtual" },
        ],
      },
    }),
    defineField({
      name: "audiences",
      title: "Suited to",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: "e.g. nursing associations, hospital leadership teams.",
    }),
    defineField({ name: "image", title: "Image", type: "accessibleImage" }),
  ],
  preview: { select: { title: "title", subtitle: "summary", media: "image" } },
});
