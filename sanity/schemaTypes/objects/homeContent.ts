import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * Homepage sections (docs/design-spec.md 5.1), typed instead of the generic
 * section builder. Shape matches `HomeContent` in lib/home/content.ts; any
 * section left empty falls back to the final copy in code. Text may keep
 * "[NEEDED: …]" markers: they show as dashed boxes in preview and are hidden
 * on the live site.
 */

const NEEDED_HINT = 'Keep "[NEEDED: …]" until you have the real wording; it is hidden on the live site.';

const text = (name: string, title: string, options: { rows?: number; description?: string } = {}) =>
  options.rows
    ? defineField({ name, title, type: "text", rows: options.rows, description: options.description })
    : defineField({ name, title, type: "string", description: options.description });

const linkField = (name: string, title: string) => defineField({ name, title, type: "link" });

const links = (name = "links", title = "Links") =>
  defineField({ name, title, type: "array", of: [defineArrayMember({ type: "link" })] });

const section = (name: string, title: string, fields: ReturnType<typeof defineField>[]) =>
  defineField({ name, title, type: "object", options: { collapsible: true, collapsed: true }, fields });

export const homeContent = defineType({
  name: "homeContent",
  title: "Home page content",
  type: "object",
  fields: [
    section("seo", "Search and sharing", [text("title", "Title"), text("description", "Meta description", { rows: 3 }), text("ogImageAlt", "Share image alt text")]),
    linkField("speakerLink", 'Speaker link ("Booking a speaker? See talks →")'),
    section("hero", "1. Hero", [
      text("eyebrow", "Eyebrow"),
      text("headingLead", "Headline, first sentence"),
      text("headingTurn", "Headline, second sentence (set in italic)"),
      text("subhead", "Subheadline", { rows: 3 }),
      linkField("primary", "Main button"),
      linkField("secondary", "Second link"),
      text("imageAlt", "Photo alt text"),
      text("chipsLegend", "Stage chips label"),
      text("chipsGroupLabel", "Stage chips accessible name"),
      defineField({
        name: "chips",
        title: "Stage chips",
        type: "array",
        of: [
          defineArrayMember({
            name: "stageChip",
            type: "object",
            fields: [text("value", "Key (exploring, planning, launching, scaling)"), text("label", "Chip"), text("line", "Line shown under the chips", { rows: 2 }), links()],
            preview: { select: { title: "label", subtitle: "line" } },
          }),
        ],
      }),
    ]),
    section("path", "2. Align. Build. Create.", [
      text("heading", "Heading"),
      text("intro", "Intro", { rows: 2 }),
      text("pullLine", "Pull line under the ring"),
      defineField({
        name: "arcs",
        title: "Arcs",
        type: "array",
        validation: (rule) => rule.max(3),
        of: [
          defineArrayMember({
            name: "homeArc",
            type: "object",
            fields: [
              defineField({ name: "key", title: "Arc", type: "string", options: { list: ["align", "build", "create"] } }),
              text("name", "Name"),
              text("line", "Line", { rows: 2, description: NEEDED_HINT }),
              links(),
            ],
            preview: { select: { title: "name", subtitle: "line" } },
          }),
        ],
      }),
    ]),
    section("challenge", "3. The challenge", [
      text("eyebrow", "Eyebrow"),
      text("heading", "Heading"),
      defineField({ name: "body", title: "Body paragraphs", type: "array", of: [defineArrayMember({ type: "text", rows: 3 })] }),
      defineField({
        name: "days",
        title: "Five days",
        type: "array",
        validation: (rule) => rule.max(5),
        of: [
          defineArrayMember({
            name: "challengeDay",
            type: "object",
            fields: [text("label", "Label"), text("line", "One line", { description: NEEDED_HINT })],
            preview: { select: { title: "label", subtitle: "line" } },
          }),
        ],
      }),
      defineField({
        name: "facts",
        title: "Facts row",
        type: "array",
        of: [
          defineArrayMember({
            name: "challengeFact",
            type: "object",
            fields: [text("label", "Label"), text("value", "Value", { description: NEEDED_HINT })],
            preview: { select: { title: "label", subtitle: "value" } },
          }),
        ],
      }),
      text("closingLine", "Closing line"),
      linkField("primary", "Button"),
      linkField("secondary", "Small link"),
    ]),
    section("tools", "4. Tools", [
      text("heading", "Heading"),
      defineField({
        name: "calculator",
        title: "Calculator panel",
        type: "object",
        fields: [text("title", "Title"), text("body", "Body", { rows: 3 }), linkField("cta", "Button"), text("note", "Note under the button")],
      }),
      defineField({
        name: "quiz",
        title: "Self-check panel",
        type: "object",
        fields: [text("title", "Title"), text("body", "Body", { rows: 3 }), linkField("cta", "Button"), text("note", "Note under the button")],
      }),
    ]),
    section("about", "5. Meet Anita Lee", [
      text("heading", "Heading"),
      text("body", "Body", { rows: 3 }),
      text("quote", "Quote", { rows: 2 }),
      text("credentials", "Credentials", { rows: 3, description: NEEDED_HINT }),
      linkField("link", "Link"),
      text("imageAlt", "Photo alt text"),
    ]),
    section("speaking", "7. Speaking", [text("heading", "Heading"), text("body", "Body", { rows: 2 }), linkField("link", "Link"), text("imageAlt", "Photo alt text")]),
    section("signup", "8. Checklist signup", [text("heading", "Heading"), text("body", "Body", { rows: 3 }), text("buttonLabel", "Button")]),
  ],
});
