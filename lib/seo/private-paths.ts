/**
 * Paths that are never indexed (docs/seo-plan.md 5.1 to 5.3). Shared by
 * next.config.ts (X-Robots-Tag + Cache-Control), proxy.ts, robots.ts and the
 * sitemap, so the lists can't drift apart. Relative imports only: this file is
 * also loaded by next.config.ts.
 */

/** Get `X-Robots-Tag: noindex, nofollow` and private, no-store caching. */
export const NOINDEX_PATH_PREFIXES = [
  "/members",
  "/account",
  "/admin",
  "/sign-in",
  "/reset-password",
  "/auth",
  "/claim",
  "/thanks",
  "/api/members",
  "/dev",
] as const;

/**
 * robots.txt Disallow. `/sign-in`, `/reset-password`, `/claim` and `/thanks`
 * are deliberately NOT disallowed: crawlers must fetch them to see noindex.
 * `/members` and `/admin` (no trailing slash) also cover the index pages.
 */
export const ROBOTS_DISALLOW = ["/api/", "/studio", "/members", "/account", "/admin", "/auth/"] as const;

/** Never listed in the sitemap, whatever the CMS says. */
export const SITEMAP_EXCLUDED_PREFIXES = [...NOINDEX_PATH_PREFIXES, "/studio", "/api"] as const;

export function matchesPrefix(pathname: string, prefixes: readonly string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function isNoIndexPath(pathname: string): boolean {
  return matchesPrefix(pathname, NOINDEX_PATH_PREFIXES);
}
