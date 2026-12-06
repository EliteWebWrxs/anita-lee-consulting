import { UserIcon } from "@sanity/icons/User";
import { defineArrayMember, defineField, defineType } from "sanity";
import { slugField } from "../fields";

export const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (r) => r.required() }),
    slugField({ source: "name" }),
    defineField({ name: "role", title: "Role", type: "string" }),
    defineField({
      name: "credentials",
      title: "Credentials",
      type: "array",
      description: "Only credentials Anita has confirmed. Used in article bylines and structured data.",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({ name: "image", title: "Photo", type: "accessibleImage" }),
    defineField({ name: "bio", title: "Short bio", type: "richText" }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "image" } },
});
