import { CommentIcon } from "@sanity/icons/Comment";
import { defineField, defineType } from "sanity";
import { permissionToPublishField } from "../fields";

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  icon: CommentIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "source", title: "Source and permission" },
  ],
  fields: [
    defineField({
      name: "quote",
      title: "Quote",
      type: "text",
      rows: 5,
      group: "content",
      description: "The person's words exactly as given. Do not paraphrase or edit meaning.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "personName", title: "Name", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "personRole",
      title: "Role or credential",
      type: "string",
      group: "content",
      description: "As the person wants it shown, e.g. NP, owner of a medspa.",
    }),
    defineField({ name: "photo", title: "Photo", type: "accessibleImage", group: "content" }),
    defineField({
      name: "offer",
      title: "Related offer",
      type: "string",
      group: "content",
      options: {
        list: [
          { title: "Consulting", value: "consulting" },
          { title: "Clinician to CEO challenge", value: "challenge" },
          { title: "Course", value: "course" },
          { title: "Speaking", value: "speaking" },
          { title: "General", value: "general" },
        ],
      },
    }),
    defineField({
      name: "courseSlug",
      title: "Course slug",
      type: "string",
      group: "content",
      description: "If about a course, the course's URL slug (courses live in the Courses workspace).",
      hidden: ({ parent }) => (parent as { offer?: string } | undefined)?.offer !== "course",
    }),
    { ...permissionToPublishField(), group: "source" },
    defineField({
      name: "permissionDate",
      title: "Permission given on",
      type: "date",
      group: "source",
      validation: (rule) =>
        rule.custom((value: string | undefined, context) => {
          const parent = context.parent as { permissionToPublish?: boolean } | undefined;
          return parent?.permissionToPublish && !value ? "Record when permission was given." : true;
        }),
    }),
    defineField({
      name: "sourceType",
      title: "Where it came from",
      type: "string",
      group: "source",
      options: {
        list: [
          { title: "Email", value: "email" },
          { title: "Google review", value: "google" },
          { title: "LinkedIn", value: "linkedin" },
          { title: "Survey or form", value: "survey" },
          { title: "Video or call (transcribed)", value: "recording" },
          { title: "Other", value: "other" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "sourceUrl", title: "Source link", type: "url", group: "source", description: "Public review URL, if any." }),
    defineField({ name: "sourceDate", title: "Date of original", type: "date", group: "source" }),
    defineField({
      name: "sourceNotes",
      title: "Internal notes",
      type: "text",
      rows: 3,
      group: "source",
      description: "Not shown on the site. Where the written permission is stored.",
    }),
  ],
  preview: {
    select: { title: "personName", subtitle: "quote", media: "photo", ok: "permissionToPublish" },
    prepare: ({ title, subtitle, media, ok }) => ({
      title: ok ? title : `${title} (no permission yet)`,
      subtitle,
      media,
    }),
  },
});
