"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { StageChip } from "@/lib/home/content";

/**
 * Hero stage chips (docs/design-spec.md 4.6): a radio group styled as pills.
 * Arrow keys move natively. The reveal block is a polite live region with a
 * reserved height, so choosing a chip never shifts the page. Nothing is
 * selected by default. No analytics event (not in the analytics plan).
 */
export function StageChips({ legend, groupLabel, chips }: { legend: string; groupLabel: string; chips: StageChip[] }) {
  const [value, setValue] = useState<string | null>(null);
  const name = useId();
  const chosen = chips.find((chip) => chip.value === value);

  return (
    <fieldset aria-label={groupLabel}>
      <legend className="eyebrow mb-3 text-fog">{legend}</legend>
      <div className="grid grid-cols-2 gap-2 md:flex md:flex-wrap md:gap-3">
        {chips.map((chip) => (
          <label key={chip.value} className="chip">
            <input
              type="radio"
              name={name}
              value={chip.value}
              className="sr-only"
              checked={value === chip.value}
              onChange={() => setValue(chip.value)}
            />
            <Icon name="check" size={16} className="chip-check" />
            {chip.label}
          </label>
        ))}
      </div>
      <div aria-live="polite" className="chip-reveal mt-3 min-h-[88px] md:min-h-16">
        {chosen && (
          <p key={chosen.value} className="max-w-[46ch] text-small text-fog">
            {chosen.line}{" "}
            {chosen.links.map((link, i) => (
              <span key={link.href}>
                {i > 0 && " · "}
                <Link href={link.href} className="font-semibold text-aqua underline-offset-[0.18em] hover:underline">
                  {link.label}
                </Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </fieldset>
  );
}
