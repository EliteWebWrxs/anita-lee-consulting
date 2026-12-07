import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Merges Tailwind classes (shadcn convention). The custom type scale
 * (text-h1…text-eyebrow) is registered as font sizes so `cn("text-h3",
 * "text-fg")` keeps both instead of treating them as one conflicting group.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["hero", "h1", "h2", "h3", "h4", "quote", "number", "body", "sub", "ui", "small", "eyebrow", "arc"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
