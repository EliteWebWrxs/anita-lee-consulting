import Link from "next/link";
import { ContentText } from "@/components/content/needed";
import { isRenderable } from "@/lib/content/needed";

export type RoomRow = {
  key: string;
  /** "01" by default; pass a node (thumbnail, mini ring) to replace the numeral. */
  lead?: React.ReactNode;
  title: string;
  /** Linked title target; the row's one link. */
  href?: string;
  tagline?: string;
  body?: string[];
  meta?: string[];
  /** Extra content under the text (a button, a details list). */
  children?: React.ReactNode;
};

/**
 * Room rows (docs/design-spec.md 4.7): full-width rows with a big serif
 * numeral, H3 title, italic tagline, 2–3 lines and a meta line. 1 px rules
 * between; a linked title underlines on hover, nothing lifts. Slots that are
 * only [NEEDED] drop out in production.
 */
export function RoomRows({ rows, headingLevel = 3 }: { rows: RoomRow[]; headingLevel?: 3 | 4 }) {
  const Title = headingLevel === 3 ? "h3" : "h4";
  return (
    <ol className="border-t border-rule">
      {rows.map((row, i) => {
        const body = (row.body ?? []).filter((p) => isRenderable(p));
        const meta = (row.meta ?? []).filter((m) => isRenderable(m));
        return (
          <li key={row.key} className="grid grid-cols-4 gap-x-4 border-b border-rule py-8 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
            <div aria-hidden={row.lead ? undefined : true} className="col-span-4 md:col-span-2 lg:col-span-2">
              {row.lead ?? <span className="font-serif text-h2 font-semibold text-brass-ink [[data-tone=dark]_&]:text-brass">{String(i + 1).padStart(2, "0")}</span>}
            </div>
            <div className="col-span-4 mt-3 md:col-span-6 md:mt-0 lg:col-span-10">
              <Title className="text-h3 font-semibold">
                {row.href ? (
                  <Link href={row.href} className="underline-offset-[0.18em] hover:underline">
                    {row.title}
                  </Link>
                ) : (
                  row.title
                )}
              </Title>
              {row.tagline && isRenderable(row.tagline) && (
                <p className="mt-2 serif-italic text-h4 text-fg-muted">
                  <ContentText text={row.tagline} />
                </p>
              )}
              {body.map((paragraph, j) => (
                <p key={j} className="mt-3 max-w-[66ch]">
                  <ContentText text={paragraph} />
                </p>
              ))}
              {meta.length > 0 && (
                <ul className="mt-3 flex flex-col gap-1 text-small text-fg-muted">
                  {meta.map((m, j) => (
                    <li key={j}>
                      <ContentText text={m} />
                    </li>
                  ))}
                </ul>
              )}
              {row.children && <div className="mt-5">{row.children}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
