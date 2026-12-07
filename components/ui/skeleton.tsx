import { cn } from "@/lib/utils";

/** Loading placeholder (shadcn/ui). Member line colour; no pulse under reduced motion. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" className={cn("animate-pulse bg-[var(--m-line)] motion-reduce:animate-none", className)} {...props} />;
}

export { Skeleton };
