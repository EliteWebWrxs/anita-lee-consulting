import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { defineField, defineType } from "sanity";
import { needsReviewField } from "../fields";

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  icon: HelpCircleIcon,
  fields: [
    defineField({ name: "question", title: "Question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", title: "Answer", type: "richText", validation: (r) => r.required() }),
    defineField({
      name: "topic",
      title: "Topic",
      type: "string",
      options: {
        list: [
          { title: "General", value: "general" },
          { title: "Consulting", value: "consulting" },
          { title: "Clinician to CEO challenge", value: "challenge" },
          { title: "Courses", value: "courses" },
          { title: "Speaking", value: "speaking" },
          { title: "Billing and access", value: "billing" },
        ],
      },
      initialValue: "general",
    }),
    needsReviewField(),
  ],
  preview: { select: { title: "question", subtitle: "topic" } },
});
