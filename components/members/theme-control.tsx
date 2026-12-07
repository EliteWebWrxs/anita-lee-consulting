"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { prefCookie, TEXT_SIZE_COOKIE, TEXT_SIZES, THEME_COOKIE, THEMES, type TextSize, type Theme } from "@/lib/members/prefs";

const THEME_LABELS: Record<Theme, string> = { system: "System", light: "Light", dark: "Dark" };
const TEXT_SIZE_LABELS: Record<TextSize, string> = { default: "Default", large: "Large" };

/** Saves a preference cookie and applies it to every member root on the page (instant, no reload). */
function applyPref(cookie: string, attribute: "data-theme" | "data-text-size", value: string) {
  document.cookie = prefCookie(cookie, value, window.location.protocol === "https:");
  for (const el of document.querySelectorAll<HTMLElement>('[data-area="members"]')) el.setAttribute(attribute, value);
}

/**
 * A radio group styled as a segmented pill (design-spec 6.6): 48 px,
 * selected = --m-primary fill + --m-on-primary text + check icon.
 */
function Segmented<T extends string>({
  legend,
  options,
  labels,
  initial,
  hideLegend = false,
  onChoose,
}: {
  legend: string;
  options: readonly T[];
  labels: Record<T, string>;
  initial: T;
  hideLegend?: boolean;
  onChoose: (value: T) => void;
}) {
  const [selected, setSelected] = useState<T>(initial);
  const name = useId();

  return (
    <fieldset className="min-w-0">
      <legend className={hideLegend ? "sr-only" : "text-small font-semibold"}>{legend}</legend>
      <div className="mt-2 grid w-full max-w-[24rem] grid-flow-col auto-cols-fr rounded-pill border-[1.5px] border-(--m-border) p-0.5">
        {options.map((value) => (
          <label
            key={value}
            className={`flex min-w-0 min-h-12 cursor-pointer justify-center items-center gap-0.5 rounded-pill px-0.5 sm:gap-1.5 sm:px-4 text-ui font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--m-focus) ${
              selected === value ? "bg-(--m-primary) text-(--m-on-primary)" : "text-(--m-text)"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={selected === value}
              onChange={() => {
                setSelected(value);
                onChoose(value);
              }}
              className="sr-only"
            />
            {selected === value && <Icon name="check" size={12} className="sm:size-4" />}
            <span className="whitespace-nowrap">{labels[value]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Appearance: System · Light · Dark. */
export function ThemeControl({ initial, legend = "Appearance", hideLegend = false }: { initial: Theme; legend?: string; hideLegend?: boolean }) {
  return (
    <Segmented legend={legend} options={THEMES} labels={THEME_LABELS} initial={initial} hideLegend={hideLegend} onChoose={(v) => applyPref(THEME_COOKIE, "data-theme", v)} />
  );
}

/** Text size: Default · Large. */
export function TextSizeControl({ initial, legend = "Text size", hideLegend = false }: { initial: TextSize; legend?: string; hideLegend?: boolean }) {
  return (
    <Segmented
      legend={legend}
      options={TEXT_SIZES}
      labels={TEXT_SIZE_LABELS}
      initial={initial}
      hideLegend={hideLegend}
      onChoose={(v) => applyPref(TEXT_SIZE_COOKIE, "data-text-size", v)}
    />
  );
}
