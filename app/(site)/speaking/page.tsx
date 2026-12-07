import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { fetchPublic } from "@/lib/content/fetch";
import { SITE_SETTINGS_QUERY } from "@/lib/content/queries";
import type { SiteSettings } from "@/lib/content/types";

const SLUG = "speaking";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Healthcare Leadership Speaker | Anita Lee", path: "/speaking" });
}

export default async function SpeakingPage() {
  const settings = await fetchPublic<SiteSettings>(SITE_SETTINGS_QUERY);
  return (
    <CmsPage slug={SLUG} title="Speaking">
      <section aria-labelledby="inquiry">
        <h2 id="inquiry">Request availability</h2>
        <InquiryForm kind="speaking" fallbackEmail={settings?.contactEmail} />
      </section>
    </CmsPage>
  );
}
