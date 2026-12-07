import { Playfair, Source_Sans_3 } from "next/font/google";

/**
 * Type (docs/design-spec.md 1.4). Playfair 2023 variable with the `opsz`
 * axis (wght is included by default), Source Sans 3 for body and UI.
 * Only the two roman files are preloaded; italics load on use.
 *
 * The CSS variables are named after the families, not `--font-serif` /
 * `--font-sans`, because the Tailwind theme defines `--font-serif` and
 * `--font-sans` in terms of them (same names would be a cycle).
 */
export const serif = Playfair({
  subsets: ["latin"],
  axes: ["opsz"],
  style: "normal",
  display: "swap",
  variable: "--font-playfair",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const serifItalic = Playfair({
  subsets: ["latin"],
  axes: ["opsz"],
  style: "italic",
  display: "swap",
  preload: false,
  variable: "--font-playfair-italic",
  fallback: ["Georgia", "serif"],
});

export const sans = Source_Sans_3({
  subsets: ["latin"],
  style: "normal",
  display: "swap",
  variable: "--font-source-sans",
  fallback: ["system-ui", "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
});

/** Rich-text <em> in body copy only. */
export const sansItalic = Source_Sans_3({
  subsets: ["latin"],
  style: "italic",
  display: "swap",
  preload: false,
  variable: "--font-source-sans-italic",
  fallback: ["system-ui", "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
});

export const fontVariables = [serif.variable, serifItalic.variable, sans.variable, sansItalic.variable].join(" ");
