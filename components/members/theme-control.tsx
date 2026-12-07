"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { prefCookie, THEME_COOKIE, THEMES, type Theme } from "@/lib/members/prefs";

const LABELS: Record<Theme, string> = { system: "System", light: "Light", dark: "Dark" };

/**
 * Appearance: System · Light · Dark (6.6). A radio group styled as a
 * three-part pill; applies instantly (cookie + data-theme on the member root).
 */
/** Saves the choice and applies it to every member root on the page. */
function applyTheme(value: Theme) {
  document.cookie = prefCookie(THEME_COOKIE, value, window.location.protocol === "https:");
  for (const el of document.querySelectorAll<HTMLElement>('[data-area="members"]')) el.setAttribute("data-theme", value);
}

export function ThemeControl({ initial, legend = "Appearance" }: { initial: Theme; legend?: string }) {
  const [theme, setTheme] = useState<Theme>(initial);
  const name = useId();

  const choose = (value: Theme) => {
    setTheme(value);
    applyTheme(value);
  };

  return (
    <fieldset>
      <legend className="text-small font-semibold">{legend}</legend>
      <div className="mt-2 inline-flex rounded-pill border-[1.5px] border-(--m-border) p-0.5">
        {THEMES.map((value) => (
          <label
            key={value}
            className={`flex min-h-12 cursor-pointer items-center gap-1.5 rounded-pill px-4 text-ui font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--m-focus) ${
              theme === value ? "bg-(--m-primary) text-(--m-on-primary)" : "text-(--m-text)"
            }`}
          >
            <input type="radio" name={name} value={value} checked={theme === value} onChange={() => choose(value)} className="sr-only" />
            {theme === value && <Icon name="check" size={16} />}
            {LABELS[value]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
