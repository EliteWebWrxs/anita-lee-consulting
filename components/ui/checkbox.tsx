import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Native checkbox (submits without JS), shadcn look: 24 px square, 1.5 px
 * border, primary fill with a white tick when checked.
 */
function Checkbox({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      data-slot="checkbox"
      className={cn(
        "peer size-6 shrink-0 cursor-pointer appearance-none rounded-none border-[1.5px] border-input bg-white",
        "[[data-area=members]_&]:bg-[var(--m-surface)]",
        "checked:border-primary checked:bg-primary",
        "checked:bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='square'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E\")] bg-center bg-no-repeat bg-[length:16px]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "aria-invalid:border-2 aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Checkbox };
