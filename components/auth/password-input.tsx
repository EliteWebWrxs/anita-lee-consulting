"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Password field with a 48 px "Show" toggle (aria-pressed, design-spec 6.2). With `rules`,
 * the rules list sits above the field and ticks as they're met (6.2).
 */
export function PasswordInput({
  id,
  name,
  label,
  autoComplete,
  showLabel,
  rules,
  minLength,
}: {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  /** Accessible name of the toggle, e.g. "Show password"; its pressed state carries on/off. */
  showLabel: string;
  rules?: readonly { label: string; test: "length" | "letters-digits" }[];
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("");
  const rulesId = rules ? `${id}-rules` : undefined;
  const met = (test: "length" | "letters-digits") =>
    test === "length" ? value.length >= (minLength ?? 0) : /[A-Za-z]/.test(value) && /\d/.test(value);

  return (
    <div>
      <Label htmlFor={id}>
        {label}
      </Label>
      {rules && (
        <ul id={rulesId} className="mt-2 flex flex-col gap-1 text-small text-(--m-text-muted)">
          {rules.map((rule) => (
            <li key={rule.label} className={`flex items-center gap-2 ${met(rule.test) ? "text-(--m-primary)" : ""}`}>
              <span aria-hidden="true" className="inline-flex w-4 justify-center">
                {met(rule.test) ? "✓" : "·"}
              </span>
              {rule.label}
            </li>
          ))}
        </ul>
      )}
      <div className="relative mt-3">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          aria-describedby={rulesId}
          onChange={(e) => setValue(e.currentTarget.value)}
          className="pr-20"
        />
        <button
          type="button"
          aria-pressed={visible}
          aria-label={showLabel}
          onClick={() => setVisible((v) => !v)}
          className="absolute top-1 right-1 h-12 min-w-16 cursor-pointer px-3 text-small font-semibold text-(--m-primary) hover:underline"
        >
          Show
        </button>
      </div>
    </div>
  );
}
