import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Field look shared by Input, Textarea and NativeSelect (docs/design-spec.md
 * 4.5): 56 px tall, square, 1.5 px border, white fill (member surface in the
 * member area), 2 px focus outline offset 2 px, 2 px error border.
 */
export const fieldClass = cn(
  "block w-full min-w-0 min-h-14 rounded-none border-[1.5px] border-input bg-white px-4 py-3 font-sans text-base leading-[1.4] text-ink",
  "[[data-area=members]_&]:bg-[var(--m-surface)] [[data-area=members]_&]:text-[var(--m-text)]",
  "transition-colors duration-200 ease-standard motion-reduce:transition-none placeholder:text-ink-muted [[data-area=members]_&]:placeholder:text-[var(--m-text-muted)]",
  "hover:border-[var(--tone-field-hover)]",
  "focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "aria-invalid:border-2 aria-invalid:border-destructive",
  "disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground",
);

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn(fieldClass, className)} {...props} />;
}

export { Input };
