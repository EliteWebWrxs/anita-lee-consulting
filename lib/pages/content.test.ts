import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseNeeded } from "@/lib/content/needed";
import { ABOUT } from "./about";
import { BOOK } from "./book";
import { CHALLENGE } from "./challenge";
import { CONSULTING } from "./consulting";
import { CONTACT } from "./contact";
import { COURSE_TEMPLATE, COURSES_INDEX } from "./courses";
import { RESOURCES } from "./resources";
import { SPEAKING } from "./speaking";

/** The content file with markdown emphasis removed, so "*Grieving With Grace*" matches plain text. */
function source(file: string): string {
  return readFileSync(new URL(`../../docs/${file}`, import.meta.url), "utf8").replace(/\*\*?/g, "");
}

/** Shared sources: photo alts (design-spec 3.2) and site microcopy. */
const SHARED = source("design-spec.md") + source("content/microcopy/forms-and-site.md");

/** Every text run (outside [NEEDED] markers) in a copy object, skipping paths, ids and functions. */
function runs(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    if (!/^(\/|#|https?:)/.test(value) && !/^[a-z0-9-]+$/i.test(value)) {
      for (const part of parseNeeded(value)) if (part.kind === "text") out.push(part.text);
    }
  } else if (Array.isArray(value)) value.forEach((v) => runs(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => runs(v, out));
  return out;
}

/**
 * Strings that are deliberately not one run in the content file: labels the
 * layout adds, sentences split around a [NEEDED] slot, and structured fields
 * the content writes as a table or a "Label: text" line.
 */
const LAYOUT_STRINGS = new Set([
  "Facts about Anita Lee",
  "Speaker, entrepreneur and author",
  "One-hour sessions",
  "Watch on YouTube",
  "Not sure yet? Take the free self-check",
  "Or join the Clinician to CEO challenge",
  "More about Anita",
  "Use the speaking form instead.",
  "Use the speaking form",
  "Sign in",
  "Course",
  "Refund policy",
  "Opens",
  "What to expect",
  "Back to home",
  "youtube.com/@anitaleeconsulting",
  "General Admission",
  "VIP",
  "$97",
  "$197",
  "From $97",
  "Live Q&A:",
  "About",
  "each day",
  "Clinician to CEO Startup Checklist",
  "MedSpa Profit Calculator",
  "Are You Ready to Own a Practice?",
  "All articles",
  "Taught by Anita Lee",
  "A",
  "call about the business you're building and what would help most right now.",
  "See what's inside ↓",
  "Already enrolled? Go to the course",
  "Enrollment is closed right now. Get the free startup checklist and you'll hear when it opens.",
  "Tell me when it opens",
  "Questions? Book a discovery call",
  "Photo: Mir Salgado Photography",
  "Quick routes",
  "Direct",
]);

const PAGES: [string, string, unknown][] = [
  ["about.md", "ABOUT", ABOUT],
  ["consulting.md", "CONSULTING", CONSULTING],
  ["clinician-to-ceo.md", "CHALLENGE", CHALLENGE],
  ["courses.md", "COURSES_INDEX", COURSES_INDEX],
  ["course-sales-template.md", "COURSE_TEMPLATE", COURSE_TEMPLATE],
  ["speaking.md", "SPEAKING", SPEAKING],
  ["resources.md", "RESOURCES", RESOURCES],
  ["book.md", "BOOK", BOOK],
  ["contact.md", "CONTACT", CONTACT],
];

describe("page copy is verbatim from docs/content/pages", () => {
  it.each(PAGES)("%s → %s", (file, _name, copy) => {
    const md = source(`content/pages/${file}`);
    const missing = runs(copy).filter((text) => !LAYOUT_STRINGS.has(text) && !md.includes(text) && !SHARED.includes(text));
    expect(missing).toEqual([]);
  });

  it("states no price beyond the confirmed $97 GA and $197 VIP", () => {
    const all = JSON.stringify([ABOUT, CONSULTING, CHALLENGE, COURSES_INDEX, SPEAKING, RESOURCES, BOOK, CONTACT]);
    expect(all.match(/\$\d+(?:,\d{3})*/g)?.sort()).toEqual(["$197", "$197", "$197", "$97", "$97", "$97", "$97"].sort());
  });
});
