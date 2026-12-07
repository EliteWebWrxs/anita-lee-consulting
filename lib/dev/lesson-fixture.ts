import type { RichText } from "@/lib/content/types";
import type { LessonDownload } from "@/components/members/download-row";

/**
 * Fixture for /dev/lesson-preview. Placeholder text only: it describes the
 * layout and invents no course content, titles or facts.
 */
export const SAMPLE_LABEL = "Sample lesson (placeholder)";

let key = 0;
const k = () => `fx${++key}`;
const block = (style: "normal" | "h2" | "h3" | "blockquote", text: string, listItem?: "bullet" | "number") => ({
  _type: "block" as const,
  _key: k(),
  style,
  markDefs: [],
  ...(listItem ? { listItem, level: 1 } : {}),
  children: [{ _type: "span" as const, _key: k(), text, marks: [] }],
});

export const SAMPLE_BODY: RichText = [
  block("normal", "Placeholder paragraph. The lesson text from Sanity renders here at body size, with a line length of up to 65 characters so it stays easy to read on a phone between shifts."),
  block("normal", "A second placeholder paragraph, so the spacing between paragraphs can be reviewed. Real lessons will replace all of this text."),
  block("h2", "Placeholder heading"),
  block("normal", "Headings inside lessons use the serif. Lists use the primary colour for their markers:"),
  block("normal", "First placeholder list item", "bullet"),
  block("normal", "Second placeholder list item, long enough to wrap onto a second line on a phone", "bullet"),
  block("normal", "Third placeholder list item", "bullet"),
  block("blockquote", "Placeholder callout. Callouts sit on the surface colour with a thin accent rule on the left."),
  block("h3", "Placeholder subheading"),
  block("normal", "A closing placeholder paragraph. The last line of the lesson must scroll clear of the fixed action bar at the bottom of the screen."),
];

export const SAMPLE_DOWNLOADS: LessonDownload[] = [
  { key: "a", name: "Placeholder worksheet", type: "PDF", size: "240 KB", href: null },
  { key: "b", name: "Placeholder template with a longer file name that wraps", type: "DOCX", size: "1.2 MB", href: null, demoState: "failed" },
  { key: "c", name: "Placeholder checklist", type: "PDF", size: "96 KB", href: null, demoState: "denied" },
];
