/** Site-wide constants and the canonical origin (NEXT_PUBLIC_SITE_URL). */

export const SITE_NAME = "Anita Lee Consulting";

const DEFAULT_SITE_URL = "http://localhost:3000";

/** Canonical origin with no trailing slash. Falls back to localhost when unset or invalid. */
export function readSiteUrl(raw: string | undefined): string {
  const value = raw?.trim();
  if (!value) return DEFAULT_SITE_URL;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return DEFAULT_SITE_URL;
    return url.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL = readSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

/** Absolute URL on the canonical origin. */
export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}
