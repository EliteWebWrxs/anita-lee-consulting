import { PlayIcon } from "@sanity/icons/Play";
import { defineArrayMember, defineField, defineType } from "sanity";
import { needsReviewField, slugField } from "../fields";

/**
 * PAID CONTENT. Lives only in the private courses dataset.
 * - `body`, `video` and `downloads` are only read server-side after an
 *   entitlement check.
 * - `video.videoId` is an id on the video host, never a playable public URL;
 *   playback tokens are signed per request on the server.
 * - Download files are Sanity file assets. Their CDN URLs are public to anyone
 *   who has them, so they are never sent to the browser: members download via
 *   a server route that streams the file after checking access.
 */
export const lesson = defineType({
  name: "lesson",
  title: "Lesson",
  type: "document",
  icon: PlayIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "video", title: "Video" },
    { name: "downloads", title: "Downloads" },
  ],
  fields: [
    defineField({ name: "title", title: "Title", type: "string", group: "content", validation: (r) => r.required() }),
    { ...slugField({ description: "Used in the member lesson address." }), group: "content" },
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 2,
      group: "content",
      description: "Shown in the course outline, including on the public sales page. Do not put paid content here.",
    }),
    defineField({ name: "body", title: "Lesson text", type: "richText", group: "content" }),
    defineField({
      name: "video",
      title: "Video",
      type: "object",
      group: "video",
      fields: [
        defineField({
          name: "provider",
          title: "Video host",
          type: "string",
          description: "Pending decision: Mux, Bunny Stream or Vimeo.",
          options: {
            list: [
              { title: "Mux", value: "mux" },
              { title: "Bunny Stream", value: "bunny" },
              { title: "Vimeo", value: "vimeo" },
            ],
          },
        }),
        defineField({
          name: "videoId",
          title: "Video ID",
          type: "string",
          description:
            "The ID from the video host (Mux playback ID, Bunny video GUID or Vimeo video ID). Not a share link.",
          validation: (rule) =>
            rule.custom((value: string | undefined, context) => {
              const provider = (context.parent as { provider?: string } | undefined)?.provider;
              if (provider && !value) return "Enter the video ID.";
              if (value && /^https?:\/\//.test(value)) return "Enter the ID only, not a link.";
              return true;
            }),
        }),
        defineField({ name: "durationSeconds", title: "Length (seconds)", type: "number", validation: (r) => r.min(0).integer() }),
        defineField({ name: "captionsNote", title: "Captions", type: "string", description: "Where the captions are managed, if any." }),
      ],
    }),
    defineField({
      name: "downloads",
      title: "Downloads",
      type: "array",
      group: "downloads",
      of: [
        defineArrayMember({
          name: "lessonDownload",
          title: "Download",
          type: "object",
          fields: [
            defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
            defineField({
              name: "file",
              title: "File",
              type: "file",
              options: { storeOriginalFilename: false },
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: "title" } },
        }),
      ],
    }),
    needsReviewField(),
  ],
  preview: { select: { title: "title", subtitle: "summary" } },
});
