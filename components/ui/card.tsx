import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Panel (shadcn/ui Card), Full Circle version: square corners, no shadow,
 * room surface colour (white on paper and mist). A flex column, so a
 * CardFooter sits on the bottom edge and side-by-side cards line up.
 */
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn("flex h-full flex-col bg-card p-6 text-card-foreground md:p-8 lg:p-10", className)} {...props} />;
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex flex-col gap-3", className)} {...props} />;
}

function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 data-slot="card-title" className={cn("text-h3 font-semibold", className)} {...props} />;
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="card-description" className={cn("max-w-[52ch]", className)} {...props} />;
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("mt-4", className)} {...props} />;
}

/** Actions and notes, pushed to the bottom of the card. */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("mt-auto flex flex-col items-start gap-3 pt-6", className)} {...props} />;
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
