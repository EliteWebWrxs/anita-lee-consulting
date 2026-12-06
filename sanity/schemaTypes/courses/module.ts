import { FolderIcon } from "@sanity/icons/Folder";
import { defineArrayMember, defineField, defineType } from "sanity";

export const courseModule = defineType({
  name: "module",
  title: "Module",
  type: "document",
  icon: FolderIcon,
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "summary", title: "Summary", type: "text", rows: 3 }),
    defineField({
      name: "lessons",
      title: "Lessons (in order)",
      type: "array",
      description: "Drag to reorder.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "lesson" }] })],
      validation: (rule) => rule.unique(),
    }),
  ],
  preview: {
    select: { title: "title", lessons: "lessons" },
    prepare: ({ title, lessons }) => ({
      title,
      subtitle: `${Array.isArray(lessons) ? lessons.length : 0} lessons`,
    }),
  },
});
