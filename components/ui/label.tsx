import * as React from "react";
import { cn } from "@/lib/utils";

/** Field label (4.5): 16 px semibold, above the field. A native <label> so it works before hydration. */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return <label data-slot="label" className={cn("block text-ui font-semibold text-fg", className)} {...props} />;
}

/** Help text under a label or field. */
function FieldHelp({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="field-help" className={cn("text-small text-fg-muted", className)} {...props} />;
}

/** Inline error under a field (role/id set by the caller for aria-describedby). */
function FieldError({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="field-error" className={cn("flex items-start gap-1.5 text-small font-semibold text-danger", className)} {...props} />;
}

export { Label, FieldHelp, FieldError };
