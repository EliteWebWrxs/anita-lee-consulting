import { DASHBOARD_COPY } from "@/lib/members/member-copy";
import { Skeleton } from "@/components/ui/skeleton";

/** Skeletons at the card and row sizes (design-spec 6.3); the pulse stops under reduced motion. */
export default function MembersLoading() {
  return (
    <div role="status" className="px-6 pt-20 pb-10 lg:px-0 lg:pt-12">
      <span className="sr-only">{DASHBOARD_COPY.loading}</span>
      <div aria-hidden="true">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-12 w-12 rounded-full" />
        </div>
        <Skeleton className="mt-6 h-[236px]" />
        <Skeleton className="mt-10 h-7 w-40" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="mt-3 flex h-18 items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="mt-2 h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
