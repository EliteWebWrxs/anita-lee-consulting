import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList, type Crumb } from "@/lib/seo/schema";

/**
 * Visible trail + BreadcrumbList from the same array, so they always match
 * (docs/seo-plan.md 2.3). Used on course sales pages, blog, the resources hub
 * and legal pages only. The last crumb is the current page.
 */
export function Breadcrumbs({ trail, className }: { trail: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 text-small text-ink-muted">
        {trail.map((crumb, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={crumb.path} className="inline-flex items-center gap-x-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {last ? (
                <span aria-current="page" className="text-ink">
                  {crumb.name}
                </span>
              ) : (
                <Link href={crumb.path} className="inline-flex min-h-12 items-center underline-offset-[0.18em] hover:underline">
                  {crumb.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <JsonLd nodes={[breadcrumbList(trail)]} />
    </nav>
  );
}
