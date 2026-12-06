import { CalendarIcon } from "@sanity/icons/Calendar";
import { defineField, defineType } from "sanity";
import { mailchimpTagField, slugField } from "../fields";

export const event = defineType({
  name: "event",
  title: "Event",
  type: "document",
  icon: CalendarIcon,
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({
      name: "eventType",
      title: "Type",
      type: "string",
      options: {
        list: [
          { title: "Speaking engagement", value: "speaking" },
          { title: "Clinician to CEO challenge", value: "challenge" },
          { title: "Webinar or workshop", value: "webinar" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "startsAt", title: "Starts", type: "datetime", validation: (r) => r.required() }),
    defineField({
      name: "endsAt",
      title: "Ends",
      type: "datetime",
      validation: (rule) =>
        rule.custom((value: string | undefined, context) => {
          const start = (context.parent as { startsAt?: string } | undefined)?.startsAt;
          return value && start && value < start ? "End must be after the start." : true;
        }),
    }),
    defineField({ name: "timezone", title: "Time zone", type: "string", description: "IANA name, e.g. America/Chicago." }),
    defineField({ name: "isOnline", title: "Online event", type: "boolean", initialValue: false }),
    defineField({ name: "venue", title: "Venue or host organisation", type: "string" }),
    defineField({ name: "location", title: "City / region", type: "string" }),
    defineField({ name: "summary", title: "Summary", type: "text", rows: 3 }),
    defineField({ name: "registrationUrl", title: "Registration link", type: "url" }),
    mailchimpTagField({ description: "Tag for people who register through this site, if any." }),
    defineField({ name: "image", title: "Image", type: "accessibleImage" }),
  ],
  orderings: [{ title: "Soonest first", name: "startsAsc", by: [{ field: "startsAt", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "startsAt", media: "image" } },
});
