import { ContentText } from "@/components/content/needed";
import { isRenderable } from "@/lib/content/needed";

export type Fact = { label: string; value: string };

/**
 * Fact block (docs/design-spec.md 4.7): single-column <dl>, labels in a 35%
 * column on md+. Rows that are only [NEEDED] are omitted in production.
 */
export function FactList({ facts }: { facts: Fact[] }) {
  const rows = facts.filter((fact) => isRenderable(fact.value));
  return (
    <dl className="mx-auto max-w-[56rem] border-t border-rule">
      {rows.map((fact) => (
        <div key={fact.label} className="grid gap-1 border-b border-rule py-4 md:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)] md:gap-6">
          <dt className="eyebrow text-fg-muted">{fact.label}</dt>
          <dd>
            <ContentText text={fact.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
