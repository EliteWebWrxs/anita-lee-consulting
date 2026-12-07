/**
 * Old WordPress URLs (docs/redirects.csv, docs/seo-plan.md 5.4 and 5.7).
 *
 * Served by proxy.ts so a moved page gets a literal 301 straight to its final
 * destination (Next's `permanent` redirects send 308) and a retired page gets
 * a real 410. Paths are matched without a trailing slash and in lowercase, so
 * `/about/`, `/about` and `/About/` behave the same.
 *
 * The CSV stays the human-readable source; lib/seo/legacy-urls.test.ts checks
 * that every CSV row resolves as listed here. When you change one, change both.
 * Every pattern here must also be covered by `config.matcher` in proxy.ts.
 */

export type LegacyResult = { status: 301; location: string } | { status: 410 };

/** Old path (no trailing slash, lowercase) → new path. */
export const LEGACY_REDIRECTS: Readonly<Record<string, string>> = {
  "/home": "/",
  "/privacy-2": "/privacy",
  "/terms-2": "/terms",
  "/my-account": "/sign-in",
  "/category/uncategorized": "/blog",
  "/author/anita2911": "/about",
  "/sitemap_index.xml": "/sitemap.xml",
  "/wp-sitemap.xml": "/sitemap.xml",
  "/page-sitemap.xml": "/sitemap.xml",
  "/post-sitemap.xml": "/sitemap.xml",
  "/product-sitemap.xml": "/sitemap.xml",
  "/product_cat-sitemap.xml": "/sitemap.xml",
  "/product_tag-sitemap.xml": "/sitemap.xml",
  // Media attachment pages that show Anita, the logo or the challenge graphic.
  "/clinician-to-ceo-medspa-profit-plan-challenge-hero-2": "/clinician-to-ceo",
  "/clinician-to-ceo-medspa-profit-plan-challenge-hero": "/clinician-to-ceo",
  "/medspa-profit-plan-challenge-promotional-graphic": "/clinician-to-ceo",
  "/anita-lee-consulting-logo": "/",
  "/anita-lee-consulting-logo-1": "/",
  "/anita-lee-consulting-logo-2": "/",
  "/anita-lee-consulting-logo-3": "/",
  "/brandingsessionpart2-69": "/about",
  "/brandingsessionpart2-38": "/about",
  "/brandinganita-96": "/about",
  "/brandingsessionpart2-19": "/about",
  "/anita-lee-consulting-founder-scaled-1": "/about",
  "/anita-lee-consulting-founder": "/about",
  "/coach-anita-scaled-1": "/about",
  "/coach-anita": "/about",
  "/anita-in-the-office": "/about",
  "/anita-lee-1": "/about",
  "/anita-lee": "/about",
  "/anita-with-mic": "/speaking",
  "/anita-with-mic-2": "/speaking",
  "/sundresses-and-sneakers-brunch": "/speaking",
  "/sundresses-and-sneakers-brunch-1-1": "/speaking",
  "/sundresses-and-sneakers-brunch-2": "/speaking",
  "/sundresses-and-sneakers-meet-and-greet": "/speaking",
  "/anitas-hand-with-mic": "/speaking",
  "/anitas-hand-with-mic-1-1": "/speaking",
  "/anitas-hand-with-mic-2": "/speaking",
  "/anita-lee-empowerment-brunch-audience": "/speaking",
};

/** Retired paths that return 410 (exact match, no trailing slash, lowercase). */
export const GONE_PATHS: ReadonlySet<string> = new Set([
  "/cart",
  "/checkout",
  "/shop",
  "/shop/feed",
  "/feed",
  "/comments/feed",
  "/sitemap.rss",
  "/woocommerce-placeholder",
  "/intent_vs_intention_short_",
  // Stock photo attachment pages: no destination page.
  "/white-collar-workers-are-meeting-at-meeting-room",
  "/multiethnic-journalists-during-press-campaign-in-conference-room",
  "/cheerful-female-pharmacist-talks-with-customer",
  "/man-with-resume-under-his-arm-arrives-for-interview",
  "/senior-businessman-holding-digital-tablet-and-looking-at-camera",
  "/business-people-applauding-presentation-at-diversity-conference",
  "/business-people-applauding-presentation-at-diversity-conference-2",
  "/group-of-business-people-gather-together-for-business-meeting-and-presentation",
  "/business-people-having-corporate-meeting-in-modern-conference-room",
  "/group-of-white-collar-workers-are-meeting-in-meeting-room",
  "/professional-businesswoman-on-phone-in-modern-office-holding-clipboard-and-looking-out-window",
  "/from-the-other-side",
  "/confident-business-woman-smiling-in-modern-office-corridor-casual-yet-professional-portrait",
  "/presenting-a-new-business-concept",
  "/coworkers-talking-on-business-meeting-on-office",
  "/arab-guide-addressing-diverse-tourists-in-auditorium",
  "/wide-shot-of-multiethnic-business-team-talking-at-meeting-table",
  "/wide-shot-of-multiethnic-business-team-talking-at-meeting-table-2",
  "/wide-shot-of-multiethnic-business-team-talking-at-meeting-table-3",
  "/discussions-between-business-colleagues",
  "/discussions-between-business-colleagues-2",
  "/discussions-between-business-colleagues-3",
  "/positive-audience-reactions",
  "/business-conference-participants-listening-to-a-young-womans-speech",
  "/creative-team-brainstorming-with-sticky-notes-in-office",
  "/african-american-and-caucasian-project-managers-using-kanban-technique",
  "/inspirational-female-keynote-speaker",
  "/hispanic-woman-politician-gesturing-while-addressing-voters-at-podium",
]);

/** Retired path trees that return 410 (the prefix itself and everything under it). */
export const GONE_PREFIXES = [
  "/product",
  "/product-category",
  "/product-tag",
  "/wp-content/uploads",
  "/wp-json",
] as const;

/** WordPress query-string URLs on the home path (`/?…`). */
function resolveHomeQuery(params: URLSearchParams): LegacyResult | null {
  if (params.has("attachment_id")) return { status: 410 };
  if (params.get("post_type") === "popup") {
    return params.get("p") === "181" ? { status: 301, location: "/book" } : { status: 410 };
  }
  return null;
}

/** "/About/" → "/about". Keeps "/" as is. */
export function normalizeLegacyPath(pathname: string): string {
  const lower = pathname.toLowerCase();
  const trimmed = lower.length > 1 ? lower.replace(/\/+$/, "") : lower;
  return trimmed || "/";
}

/**
 * What an old URL should do, or null when it isn't a legacy URL (the request
 * then continues normally). Trailing-slash variants of live pages (`/about/`)
 * are left to Next's own trailing-slash redirect.
 */
export function resolveLegacyUrl(pathname: string, search: string | URLSearchParams = ""): LegacyResult | null {
  const path = normalizeLegacyPath(pathname);
  const params = typeof search === "string" ? new URLSearchParams(search) : search;

  if (path === "/") return resolveHomeQuery(params);

  const location = LEGACY_REDIRECTS[path];
  if (location) return { status: 301, location };

  if (GONE_PATHS.has(path)) return { status: 410 };
  if (GONE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) return { status: 410 };

  return null;
}

/** Body for a 410: short, useful, noindex. */
export const GONE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>No longer available | Anita Lee Consulting</title></head><body style="font-family:system-ui,sans-serif;background:#f5f3f1;color:#221825;max-width:35rem;margin:4rem auto;padding:0 1.5rem;line-height:1.6"><h1 style="font-family:Georgia,serif;font-weight:600">This page has been retired.</h1><p>The old shop and its product pages are no longer on this site.</p><p><a href="/" style="color:#236672;display:inline-block;padding:0.75rem 0">Home</a> · <a href="/about" style="color:#236672;display:inline-block;padding:0.75rem 0">About Anita</a></p></body></html>`;
