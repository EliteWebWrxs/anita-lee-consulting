import type { MetadataRoute } from "next";
import type { SitemapDoc } from "@/lib/content/types";
import { routes, TOOL_SLUGS } from "@/lib/routes";
import { matchesPrefix, ROBOTS_DISALLOW, SITEMAP_EXCLUDED_PREFIXES } from "./private-paths";

/** App routes whose content is a Sanity `page` with the same slug. */
export const FIXED_PAGE_SLUGS = [
  "about",
  "consulting",
  "clinician-to-ceo",
  "speaking",
  "book",
  "contact",
  "privacy",
  "terms",
  "refund-policy",
  "disclaimer",
] as const;

/** Indexable routes that exist whatever the CMS holds. */
export const STATIC_PUBLIC_PATHS = [
  routes.home(),
  routes.coursesIndex(),
  routes.resourcesIndex(),
  routes.blogIndex(),
  routes.freeResource(TOOL_SLUGS.calculator),
  routes.freeResource(TOOL_SLUGS.quiz),
  ...FIXED_PAGE_SLUGS.map((slug) => routes.page(slug)),
] as const;

export type SitemapInput = {
  siteUrl: string;
  home: SitemapDoc | null;
  pages: SitemapDoc[];
  posts: SitemapDoc[];
  resources: SitemapDoc[];
  courses: SitemapDoc[];
};

/**
 * Sitemap entries (docs/seo-plan.md 5.1): static routes plus published
 * posts, free resources and course sales pages. lastmod is the real Sanity
 * `_updatedAt`; no priority or changefreq. Anything flagged noindex, and any
 * member/auth/admin/thanks/studio/api path, is left out.
 */
export function buildSitemap(input: SitemapInput): MetadataRoute.Sitemap {
  const lastModified = new Map<string, string>();
  const excluded = new Set<string>();

  const note = (path: string, doc: SitemapDoc) => {
    if (doc.noIndex) excluded.add(path);
    else lastModified.set(path, doc._updatedAt);
  };

  if (input.home) note(routes.home(), input.home);
  for (const doc of input.pages) {
    if ((FIXED_PAGE_SLUGS as readonly string[]).includes(doc.slug)) note(routes.page(doc.slug), doc);
  }

  const paths = new Set<string>(STATIC_PUBLIC_PATHS);
  const addDocs = (docs: SitemapDoc[], toPath: (slug: string) => string) => {
    for (const doc of docs) {
      const path = toPath(doc.slug);
      paths.add(path);
      note(path, doc);
    }
  };
  addDocs(input.posts, routes.post);
  addDocs(input.resources, routes.freeResource);
  addDocs(input.courses, routes.course);

  return [...paths]
    .filter((path) => !excluded.has(path))
    .filter((path) => !matchesPrefix(path, SITEMAP_EXCLUDED_PREFIXES))
    .sort()
    .map((path) => {
      const modified = lastModified.get(path);
      return {
        url: new URL(path, input.siteUrl).toString(),
        ...(modified ? { lastModified: modified } : {}),
      };
    });
}

/** robots.txt rules (docs/seo-plan.md 5.2). */
export function buildRobots(siteUrl: string): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: [...ROBOTS_DISALLOW] },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
