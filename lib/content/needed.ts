/**
 * `[NEEDED: …]` markers in content (docs/design-spec.md, "[NEEDED] in the UI").
 * Content strings keep the marker exactly as the content files write it. In
 * development (or with NEXT_PUBLIC_SHOW_NEEDED=on, e.g. a review deployment)
 * a marker renders as a dashed box; in production it renders nothing, and a
 * slot whose only content is a marker is omitted.
 */

export type TextPart = { kind: "text"; text: string } | { kind: "needed"; note: string };

/** `[NEEDED: note]` or a bare `[NEEDED]`. */
const MARKER = /\[NEEDED(?::\s*([^\]]*))?\]/g;

export function showNeeded(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_NEEDED === "on";
}

/** Splits a content string into text and `[NEEDED]` parts. Whitespace-only text between parts is dropped. */
export function parseNeeded(input: string | null | undefined): TextPart[] {
  if (!input) return [];
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of input.matchAll(MARKER)) {
    const before = input.slice(last, match.index);
    if (before.trim()) parts.push({ kind: "text", text: before.trim() });
    parts.push({ kind: "needed", note: (match[1] ?? "").trim() });
    last = (match.index ?? 0) + match[0].length;
  }
  const rest = input.slice(last);
  if (rest.trim()) parts.push({ kind: "text", text: rest.trim() });
  return parts;
}

/** True when the string has real text (not only markers). */
export function hasText(input: string | null | undefined): boolean {
  return parseNeeded(input).some((part) => part.kind === "text");
}

/** True when the slot renders anything in the current mode. */
export function isRenderable(input: string | null | undefined, show: boolean = showNeeded()): boolean {
  return parseNeeded(input).some((part) => part.kind === "text" || show);
}

/** Plain text with markers removed (for attributes, metadata and seed checks). */
export function stripNeeded(input: string | null | undefined): string {
  return parseNeeded(input)
    .filter((part): part is Extract<TextPart, { kind: "text" }> => part.kind === "text")
    .map((part) => part.text)
    .join(" ");
}

/**
 * Like isRenderable, but in production also drops a slot whose marker sits
 * inside a sentence ("About [NEEDED: minutes] each day") or right after a
 * label ("Live Q&A: [NEEDED]"), where removing only the marker would leave
 * broken text.
 */
export function isSlotRenderable(input: string | null | undefined, show: boolean = showNeeded()): boolean {
  const parts = parseNeeded(input);
  if (show) return parts.length > 0;
  if (!parts.some((part) => part.kind === "text")) return false;
  const neededAt = parts.findIndex((part) => part.kind === "needed");
  if (neededAt === -1) return true;
  const before = parts[neededAt - 1];
  const midSentence = parts.slice(neededAt + 1).some((part) => part.kind === "text");
  const afterLabel = before?.kind === "text" && before.text.endsWith(":");
  return !midSentence && !afterLabel;
}
