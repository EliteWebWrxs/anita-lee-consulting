import Link from "next/link";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { RingSpinner } from "@/components/rings/ring-spinner";
import { cn } from "@/lib/utils";

/**
 * Pill button (docs/design-spec.md 4.3), shadcn/ui pattern. Colours come from
 * the shadcn tokens, which follow the room (paper/mist = teal, deep teal =
 * brass) and the member theme, so one variant works everywhere.
 */
export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 rounded-pill border-[1.5px] border-transparent",
    "font-sans text-ui font-semibold text-center whitespace-normal max-w-full no-underline cursor-pointer select-none",
    "transition-[background-color,border-color,color] duration-200 ease-standard",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "motion-reduce:transition-none motion-reduce:active:translate-y-0 active:translate-y-px aria-busy:cursor-progress",
    "disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:active:translate-y-0",
    "aria-disabled:cursor-not-allowed aria-disabled:border-border aria-disabled:bg-muted aria-disabled:text-muted-foreground",
    "[&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-[var(--tone-primary-hover)]",
        secondary: "border-[var(--tone-secondary-border)] bg-transparent text-[var(--tone-secondary-fg)] hover:bg-accent",
        text: "px-0! text-link underline decoration-1 underline-offset-[0.18em] hover:decoration-2",
      },
      size: {
        md: "min-h-12 px-6.5 py-3",
        lg: "min-h-14 px-6.5 py-3.5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;

/** Class list for anything that should look like a button (links, summary, label). */
export function buttonClass({ variant, size, className }: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(buttonVariants({ variant, size }), className);
}

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (e.g. a Link) with button styles. */
    asChild?: boolean;
    /** Shows the in-progress label with a spinner; keeps the width and blocks clicks. */
    loading?: boolean;
    loadingLabel?: string;
  };

export function Button({
  variant,
  size,
  asChild = false,
  loading = false,
  loadingLabel,
  className,
  children,
  onClick,
  type = "button",
  ...rest
}: ButtonProps) {
  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={buttonClass({ variant: variant ?? undefined, size: size ?? undefined, className })} {...rest}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <button
      data-slot="button"
      type={type}
      className={buttonClass({ variant: variant ?? undefined, size: size ?? undefined, className })}
      aria-busy={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      {...rest}
    >
      {loading ? (
        <>
          <RingSpinner size={16} />
          <span>{loadingLabel ?? children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

/** A link styled as a button. Trailing "→" only on links (4.3). */
export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
  ...rest
}: { href: string; variant?: ButtonVariant; size?: ButtonSize; className?: string; children: React.ReactNode } & Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
>) {
  return (
    <Link href={href} data-slot="button" className={buttonClass({ variant, size, className })} {...rest}>
      {children}
    </Link>
  );
}

/** Standalone link with an arrow that nudges on hover (4.4). */
export function ArrowLink({
  href,
  children,
  className,
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  /** Off-site link: a plain <a> instead of next/link. */
  external?: boolean;
}) {
  const Anchor = external ? "a" : Link;
  return (
    <Anchor
      href={href}
      className={cn(
        "group/arrow inline-flex min-h-12 items-center gap-1.5 text-ui font-semibold text-link no-underline",
        "hover:underline hover:decoration-[1.5px] hover:underline-offset-[0.25em]",
        className,
      )}
    >
      <span>{children}</span>
      <span aria-hidden="true" className="inline-block transition-transform duration-200 ease-standard group-hover/arrow:translate-x-[3px] motion-reduce:group-hover/arrow:translate-x-0">
        →
      </span>
    </Anchor>
  );
}
