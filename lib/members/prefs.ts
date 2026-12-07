/**
 * Member display preferences (docs/design-spec.md 1.10, 6.6), stored in
 * first-party functional cookies so the server renders the right theme with
 * no flash: `alc-theme` (system|light|dark) and `alc-text-size` (default|large).
 */
export const THEME_COOKIE = "alc-theme";
export const TEXT_SIZE_COOKIE = "alc-text-size";

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const TEXT_SIZES = ["default", "large"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export function parseTheme(value: string | null | undefined): Theme {
  return (THEMES as readonly string[]).includes(value ?? "") ? (value as Theme) : "system";
}

export function parseTextSize(value: string | null | undefined): TextSize {
  return value === "large" ? "large" : "default";
}

/** Cookie string for document.cookie (one year, whole site, Lax). */
export function prefCookie(name: string, value: string, secure: boolean): string {
  return `${name}=${value}; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}
