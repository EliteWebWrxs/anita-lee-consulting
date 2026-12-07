"use client";

import { useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * One 6-digit code input (design-spec 6.2), not six boxes. Submits the form
 * as soon as 6 digits are typed or pasted; the visible "Sign in" button stays.
 * After a wrong code the input keeps its value and is selected.
 */
export function CodeInput({ id, label, invalid, errorId }: { id: string; label: string; invalid?: boolean; errorId?: string }) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (invalid) ref.current?.select();
  }, [invalid]);

  return (
    <div>
      <Label htmlFor={id}>
        {label}
      </Label>
      <Input
        ref={ref}
        id={id}
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className="mt-3 min-h-16 text-center font-serif text-[1.75rem] tracking-[0.5em] tabular-nums"
        onChange={(e) => {
          const digits = e.currentTarget.value.replace(/\D/g, "").slice(0, 6);
          if (digits !== e.currentTarget.value) e.currentTarget.value = digits;
          if (digits.length === 6) e.currentTarget.form?.requestSubmit();
        }}
      />
    </div>
  );
}
