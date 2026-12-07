import { SiteJsonLd } from "@/components/seo/site-json-ld";
import { LivePreview } from "@/components/site/live-preview";
import { fetchPublic } from "@/lib/content/fetch";
import { SITE_SETTINGS_QUERY } from "@/lib/content/queries";
import type { SiteSettings } from "@/lib/content/types";

/**
 * Free-resource landing pages, tools and thank-you pages: NO site navigation
 * on purpose (one job per page, docs/seo-plan.md 2.1). Each page carries its
 * own small "back" link.
 */
export default async function LandingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await fetchPublic<SiteSettings>(SITE_SETTINGS_QUERY);
  return (
    <>
      <main id="main">{children}</main>
      <SiteJsonLd settings={settings} />
      <LivePreview />
    </>
  );
}
