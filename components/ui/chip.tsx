import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Chip (docs/design-spec.md 4.6): a native radio styled as a pill, so the
 * group keeps arrow-key navigation and works before hydration. Checked uses
 * the room's chip colours (teal on paper, brass on deep teal).
 */
export function Chip({
  label,
  className,
  ...input
}: Omit<React.ComponentProps<"input">, "type" | "className"> & { label: React.ReactNode; className?: string }) {
  return (
    <label
      data-slot="chip"
      className={cn(
        "group/chip relative inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-pill border-[1.5px] border-fg-muted px-5 py-3",
        "text-ui font-semibold text-fg select-none transition-colors duration-200 ease-standard motion-reduce:transition-none",
        "[[data-tone=dark]_&]:border-fog hover:border-fg hover:bg-accent",
        "has-checked:border-[var(--tone-chip-checked-bg)] has-checked:bg-[var(--tone-chip-checked-bg)] has-checked:text-[var(--tone-chip-checked-fg)]",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        className,
      )}
    >
      <input type="radio" className="sr-only" {...input} />
      <CheckIcon aria-hidden="true" className="hidden size-4 group-has-checked/chip:inline-block" strokeWidth={2.5} />
      {label}
    </label>
  );
}
