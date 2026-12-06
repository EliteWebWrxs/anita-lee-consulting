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
] as const;
