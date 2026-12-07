import type { MetadataRoute } from "next";
import { fetchPublic } from "@/lib/content/fetch";
import { SITEMAP_QUERY } from "@/lib/content/queries";
import type { SitemapDoc } from "@/lib/content/types";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSE_SITEMAP_QUERY } from "@/lib/courses/queries";
import { buildSitemap } from "@/lib/seo/sitemap";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

type SitemapData = { home: SitemapDoc | null; pages: SitemapDoc[] | null; posts: SitemapDoc[] | null; resources: SitemapDoc[] | null };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [content, courses] = await Promise.all([
    fetchPublic<SitemapData>(SITEMAP_QUERY),
    fetchCourses<SitemapDoc[]>(PUBLIC_COURSE_SITEMAP_QUERY),
  ]);

  return buildSitemap({
    siteUrl: SITE_URL,
    home: content?.home ?? null,
    pages: content?.pages ?? [],
    posts: content?.posts ?? [],
    resources: content?.resources ?? [],
    courses: courses ?? [],
  });
}
