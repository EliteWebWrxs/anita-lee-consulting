import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Alert (shadcn/ui pattern) for notices and inline errors. `notice` is the
 * warm note block (docs/design-spec.md 1.1 --color-notice; member surface in
 * the member area); `destructive` adds the 2 px error rule. Pass role="status"
 * or role="alert" from the caller.
 */
const alertVariants = cva("flex min-w-0 gap-3 px-5 py-4 text-ui leading-normal [&>svg]:mt-0.5 [&>svg]:shrink-0 [&>span]:min-w-0", {
  variants: {
    variant: {
      notice: "bg-notice text-ink [[data-area=members]_&]:bg-[var(--m-notice)] [[data-area=members]_&]:text-[var(--m-text)]",
      destructive:
        "border-l-2 border-destructive bg-notice text-destructive [[data-area=members]_&]:bg-[var(--m-notice)]",
    },
  },
  defaultVariants: { variant: "notice" },
});

function Alert({ className, variant, ...props }: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return <div data-slot="alert" className={cn(alertVariants({ variant }), className)} {...props} />;
}

export { Alert, alertVariants };
