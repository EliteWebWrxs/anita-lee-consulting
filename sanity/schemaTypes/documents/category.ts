import { TagIcon } from "@sanity/icons/Tag";
import { defineField, defineType } from "sanity";
import { slugField } from "../fields";

export const category = defineType({
  name: "category",
  title: "Category",
  type: "document",
  icon: TagIcon,
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "description", title: "Description", type: "text", rows: 3 }),
  ],
});
