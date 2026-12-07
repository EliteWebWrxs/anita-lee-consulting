/**
 * Single source of truth for public URL patterns of CMS documents.
 * Used by the Sanity Presentation tool now, and by pages, links and the
 * sitemap later. If the SEO plan (docs/seo.md) changes a pattern, change it
 * here only.
 */
export const routes = {
  home: () => "/",
  page: (slug: string) => `/${slug}`,
  blogIndex: () => "/blog",
  post: (slug: string) => `/blog/${slug}`,
  resourcesIndex: () => "/resources",
  freeResource: (slug: string) => `/resources/${slug}`,
  coursesIndex: () => "/courses",
  course: (slug: string) => `/courses/${slug}`,
  thanks: (slug: string) => `/thanks/${slug}`,
} as const;

/**
 * Reserved /thanks slug for Stripe Checkout's success_url. A free resource
 * must never use this slug.
 */
export const PURCHASE_THANKS_SLUG = "purchase";

/** App-owned member, auth and admin URLs. None of these are indexable. */
export const memberRoutes = {
  signIn: (next?: string) => (next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in"),
  signInCode: (next?: string) => (next ? `/sign-in/code?next=${encodeURIComponent(next)}` : "/sign-in/code"),
  signInPassword: (next?: string) =>
    next ? `/sign-in/password?next=${encodeURIComponent(next)}` : "/sign-in/password",
  otherEmail: () => "/sign-in/other-email",
  resetPassword: () => "/reset-password",
  resetPasswordUpdate: () => "/reset-password/update",
  authCallback: () => "/auth/callback",
  dashboard: () => "/members",
  courses: () => "/members/courses",
  course: (courseSlug: string) => `/members/courses/${courseSlug}`,
  lesson: (courseSlug: string, lessonSlug: string) => `/members/courses/${courseSlug}/${lessonSlug}`,
  account: () => "/members/account",
  download: (lessonId: string, downloadKey: string) =>
    `/api/members/downloads/${encodeURIComponent(lessonId)}/${encodeURIComponent(downloadKey)}`,
  claim: (token: string) => `/claim/${token}`,
  admin: () => "/admin",
  adminMember: (userId: string) => `/admin/members/${userId}`,
} as const;

/** Free tools with their own pages (docs/seo-plan.md section 2.1). */
export const TOOL_SLUGS = {
  calculator: "medspa-profit-calculator",
  quiz: "practice-ownership-readiness-quiz",
} as const;

/**
 * Top-level paths that a CMS `page` slug must never take, because the app
 * owns them or they would recreate a known duplicate (the old `/home`).
 */
export const RESERVED_PAGE_SLUGS = [
  "home",
  "index",
  "api",
  "studio",
  "blog",
  "resources",
  "courses",
  "members",
  "account",
  "sign-in",
  "sign-up",
  "reset-password",
  "dashboard",
  "admin",
  "checkout",
  "thanks",
  "auth",
  "claim",
] as const;
