import { parseNeeded, showNeeded } from "@/lib/content/needed";

/**
 * Placeholder for content only Anita can supply. Never replace with invented
 * facts. Development: a dashed, ink-muted box so gaps are obvious in review.
 * Production: renders nothing (docs/design-spec.md, "[NEEDED] in the UI").
 */
export function Needed({ children, inline = false }: { children: React.ReactNode; inline?: boolean }) {
  if (!showNeeded()) return null;
  const Tag = inline ? "span" : "p";
  return <Tag className="needed">[NEEDED: {children}]</Tag>;
}

/**
 * A content string that may contain `[NEEDED: …]` markers. Text renders as-is;
 * markers render as <Needed> in development and are dropped in production.
 * Returns null when nothing is left to show.
 */
export function ContentText({ text }: { text: string | null | undefined }) {
  const show = showNeeded();
  const parts = parseNeeded(text).filter((part) => part.kind === "text" || show);
  if (parts.length === 0) return null;
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && " "}
          {part.kind === "text" ? (
            part.text
          ) : (
            <Needed inline>{part.note}</Needed>
          )}
        </span>
      ))}
    </>
  );
}
