import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { memberRoutes } from "@/lib/routes";

/**
 * Runs before member, auth and admin routes (see `config.matcher`):
 * 1. `/home` → `/` with a literal 301 (docs/seo-plan.md 5.4).
 * 2. Refreshes the Supabase session cookies.
 * 3. Optimistic redirect to sign-in for signed-out visitors on /members and
 *    /admin. NOT the authorization layer: every page, server action and route
 *    handler checks the session and course access itself (lib/members).
 *
 * Public marketing pages are not matched, so they never touch the session.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/home" || pathname === "/home/") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url, 301);
  }

  const { response, userId } = await updateSession(request);

  const isProtectedPage =
    pathname === "/members" || pathname.startsWith("/members/") || pathname === "/admin" || pathname.startsWith("/admin/");

  if (!userId && isProtectedPage) {
    const redirect = NextResponse.redirect(new URL(memberRoutes.signIn(`${pathname}${search}`), request.url));
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }

  return response;
}

export const config = {
  matcher: [
    "/home",
    "/home/",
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
