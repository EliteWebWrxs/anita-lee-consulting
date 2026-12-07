import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { memberRoutes } from "@/lib/routes";
import { GONE_HTML, resolveLegacyUrl, type LegacyResult } from "@/lib/seo/legacy-urls";
import { matchesPrefix } from "@/lib/seo/private-paths";

/** Paths whose requests refresh the Supabase session (member, auth, admin). */
const SESSION_PREFIXES = ["/members", "/admin", "/account", "/sign-in", "/reset-password", "/auth", "/claim", "/api/members"];

/**
 * Runs before legacy, trailing-slash, member, auth and admin URLs (see
 * `config.matcher`):
 * 1. Old WordPress URLs (lib/seo/legacy-urls.ts): one literal 301 straight to
 *    the final page, or a 410 (docs/seo-plan.md 5.4, 5.7).
 * 2. Trailing slashes: `skipTrailingSlashRedirect` is on in next.config.ts, so
 *    Next's own 308 doesn't run first and chain into step 1. Every other
 *    `/path/` gets one 301 to `/path` here (308 for non-GET, keeping the body).
 * 3. Refreshes the Supabase session cookies.
 * 4. Optimistic redirect to sign-in for signed-out visitors on /members and
 *    /admin. NOT the authorization layer: every page, server action and route
 *    handler checks the session and course access itself (lib/members).
 *
 * Other public pages are not matched, so they never touch the session.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;

  const legacy = resolveLegacyUrl(pathname, searchParams);
  if (legacy) return legacyResponse(request, legacy);

  if (pathname.length > 1 && pathname.endsWith("/")) {
    // A plain URL, not nextUrl.clone(): NextURL re-adds the request's trailing slash when formatting.
    const url = new URL(`${pathname.replace(/\/+$/, "")}${search}`, request.url);
    const safe = request.method === "GET" || request.method === "HEAD";
    return NextResponse.redirect(url, safe ? 301 : 308);
  }

  if (!matchesPrefix(pathname, SESSION_PREFIXES)) return NextResponse.next();

  const { response, userId } = await updateSession(request);

  if (!userId && matchesPrefix(pathname, ["/members", "/admin"])) {
    const redirect = NextResponse.redirect(new URL(memberRoutes.signIn(`${pathname}${search}`), request.url));
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }

  return response;
}

function legacyResponse(request: NextRequest, result: LegacyResult): NextResponse {
  if (result.status === 410) {
    return new NextResponse(GONE_HTML, {
      status: 410,
      headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" },
    });
  }
  const url = new URL(result.location, request.url);
  // Path redirects keep campaign parameters; the old `/?post_type=…` popup URLs drop theirs.
  if (request.nextUrl.pathname !== "/") url.search = request.nextUrl.search;
  return NextResponse.redirect(url, 301);
}

/**
 * Must be literal so Next can analyse it at build time. Every path in
 * lib/seo/legacy-urls.ts is covered; lib/seo/legacy-urls.test.ts compiles this
 * list the way Next does and checks every docs/redirects.csv row.
 */
export const config = {
  matcher: [
    // Any path with a trailing slash (old WordPress URLs all had one).
    "/:path+/",
    // Legacy pages, feeds and sitemaps.
    "/(home|privacy-2|terms-2|my-account|cart|checkout|feed|sitemap\\.rss|woocommerce-placeholder|intent_vs_intention_short_)",
    "/(category/uncategorized|author/anita2911|comments/feed|shop|shop/feed)",
    "/(sitemap_index|wp-sitemap|page-sitemap|post-sitemap|product-sitemap|product_cat-sitemap|product_tag-sitemap)\\.xml",
    "/product/:path*",
    "/product-category/:path*",
    "/product-tag/:path*",
    "/wp-content/uploads/:path*",
    "/wp-json/:path*",
    // Media attachment pages with a destination.
    "/(clinician-to-ceo-medspa-profit-plan-challenge-hero|clinician-to-ceo-medspa-profit-plan-challenge-hero-2|medspa-profit-plan-challenge-promotional-graphic)",
    "/(anita-lee-consulting-logo|anita-lee-consulting-logo-1|anita-lee-consulting-logo-2|anita-lee-consulting-logo-3)",
    "/(brandingsessionpart2-69|brandingsessionpart2-38|brandinganita-96|brandingsessionpart2-19|anita-lee-consulting-founder-scaled-1|anita-lee-consulting-founder|coach-anita-scaled-1|coach-anita|anita-in-the-office|anita-lee-1|anita-lee)",
    "/(anita-with-mic|anita-with-mic-2|sundresses-and-sneakers-brunch|sundresses-and-sneakers-brunch-1-1|sundresses-and-sneakers-brunch-2|sundresses-and-sneakers-meet-and-greet|anitas-hand-with-mic|anitas-hand-with-mic-1-1|anitas-hand-with-mic-2|anita-lee-empowerment-brunch-audience)",
    // Stock photo attachment pages (410).
    "/(white-collar-workers-are-meeting-at-meeting-room|multiethnic-journalists-during-press-campaign-in-conference-room|cheerful-female-pharmacist-talks-with-customer|man-with-resume-under-his-arm-arrives-for-interview|senior-businessman-holding-digital-tablet-and-looking-at-camera|business-people-applauding-presentation-at-diversity-conference|business-people-applauding-presentation-at-diversity-conference-2|group-of-business-people-gather-together-for-business-meeting-and-presentation|business-people-having-corporate-meeting-in-modern-conference-room|group-of-white-collar-workers-are-meeting-in-meeting-room)",
    "/(professional-businesswoman-on-phone-in-modern-office-holding-clipboard-and-looking-out-window|from-the-other-side|confident-business-woman-smiling-in-modern-office-corridor-casual-yet-professional-portrait|presenting-a-new-business-concept|coworkers-talking-on-business-meeting-on-office|arab-guide-addressing-diverse-tourists-in-auditorium|wide-shot-of-multiethnic-business-team-talking-at-meeting-table|wide-shot-of-multiethnic-business-team-talking-at-meeting-table-2|wide-shot-of-multiethnic-business-team-talking-at-meeting-table-3)",
    "/(discussions-between-business-colleagues|discussions-between-business-colleagues-2|discussions-between-business-colleagues-3|positive-audience-reactions|business-conference-participants-listening-to-a-young-womans-speech|creative-team-brainstorming-with-sticky-notes-in-office|african-american-and-caucasian-project-managers-using-kanban-technique|inspirational-female-keynote-speaker|hispanic-woman-politician-gesturing-while-addressing-voters-at-podium)",
    // WordPress query-string URLs on the home path.
    { source: "/", has: [{ type: "query", key: "attachment_id" }] },
    { source: "/", has: [{ type: "query", key: "post_type" }] },
    // Member, auth and admin routes (session refresh).
    "/members/:path*",
    "/admin/:path*",
    "/account/:path*",
    "/sign-in/:path*",
    "/reset-password/:path*",
    "/auth/:path*",
    "/claim/:path*",
    "/api/members/:path*",
  ],
};
