import type { Metadata } from "next";
import { getPageBySlug } from "@/lib/content/pages";
import { pageMetadata } from "@/lib/seo/metadata";
import { Sections } from "./sections";

/**
 * A fixed app route (e.g. /about) whose content is the Sanity `page` with
 * the same slug. Missing content renders [NEEDED] placeholders.
 */
export async function cmsPageMetadata(
  slug: string,
  defaults: { title: string; description?: string; path: string },
): Promise<Metadata> {
  const page = await getPageBySlug(slug);
  return pageMetadata({ ...defaults, seo: page?.seo });
}

export async function CmsPage({ slug, title, children }: { slug: string; title: string; children?: React.ReactNode }) {
  const page = await getPageBySlug(slug);
  return (
    <article>
      <Sections sections={page?.sections} fallbackTitle={page?.title ?? title} />
      {children}
    </article>
  );
}
