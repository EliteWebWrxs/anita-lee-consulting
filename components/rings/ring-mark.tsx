/**
 * Small brand mark (2.9): outer ring, thin inner ring and the seal's two dots.
 * Light: teal / ink / teal. On deep teal: aqua / paper / aqua (brand teal is
 * about 1.75:1 there). Member: follows the member theme tokens. Decorative; the link around it carries the name.
 */
export function RingMark({ size = 28, tone = "light" }: { size?: number; tone?: "light" | "dark" | "member" }) {
  const outer = tone === "member" ? "var(--m-primary)" : tone === "dark" ? "var(--color-aqua)" : "var(--color-teal)";
  const inner = tone === "member" ? "var(--m-text)" : tone === "dark" ? "var(--color-paper)" : "var(--color-ink)";
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false" className="shrink-0">
      <circle cx="16" cy="16" r="13.5" fill="none" stroke={outer} strokeWidth="3" />
      <circle cx="16" cy="16" r="9.5" fill="none" stroke={inner} strokeWidth="1" />
      <circle cx="2.5" cy="16" r="1.6" fill={outer} />
      <circle cx="29.5" cy="16" r="1.6" fill={outer} />
    </svg>
  );
}
