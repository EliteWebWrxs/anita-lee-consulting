import Link from "next/link";
import { Fragment } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { breadcrumbList, type Crumb } from "@/lib/seo/schema";

/**
 * Visible trail + BreadcrumbList from the same array, so they always match
 * (docs/seo-plan.md 2.3). Used on course sales pages, blog, the resources hub
 * and legal pages only. The last crumb is the current page. shadcn/ui
 * Breadcrumb, with 48 px link targets and a "/" separator.
 */
export function Breadcrumbs({ trail, className }: { trail: Crumb[]; className?: string }) {
  return (
    <Breadcrumb className={className}>
      <BreadcrumbList className="gap-x-2 text-small text-ink-muted">
        {trail.map((crumb, i) => {
          const last = i === trail.length - 1;
          return (
            <Fragment key={crumb.path}>
              {i > 0 && <BreadcrumbSeparator>/</BreadcrumbSeparator>}
              <BreadcrumbItem>
                {last ? (
                  <BreadcrumbPage className="text-ink">{crumb.name}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={crumb.path} className="inline-flex min-h-12 items-center underline-offset-[0.18em] hover:text-ink hover:underline">
                      {crumb.name}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
      <JsonLd nodes={[breadcrumbList(trail)]} />
    </Breadcrumb>
  );
}
