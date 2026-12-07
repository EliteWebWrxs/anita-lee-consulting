"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

/** Full-width 56 px primary for auth and member forms; shows the content's in-progress label while the action runs. */
export function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  className = "w-full",
}: {
  children: React.ReactNode;
  pendingLabel: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" variant={variant} loading={pending} loadingLabel={pendingLabel} className={className}>
      {children}
    </Button>
  );
}
