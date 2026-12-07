import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";
import { Needed } from "@/components/content/needed";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { fetchPublic } from "@/lib/content/fetch";
import { SITE_SETTINGS_QUERY } from "@/lib/content/queries";
import type { SiteSettings } from "@/lib/content/types";

const SLUG = "contact";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Contact Anita Lee Consulting", path: "/contact" });
}

export default async function ContactPage() {
  const settings = await fetchPublic<SiteSettings>(SITE_SETTINGS_QUERY);
  return (
    <CmsPage slug={SLUG} title="Contact">
      <section aria-labelledby="message">
        <h2 id="message">Send a message</h2>
        <InquiryForm kind="contact" fallbackEmail={settings?.contactEmail} />
      </section>
      <section aria-labelledby="reach">
        <h2 id="reach">Email</h2>
        {settings?.contactEmail ? (
          <p>
            <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
          </p>
        ) : (
          <Needed>public contact email in Site settings</Needed>
        )}
      </section>
    </CmsPage>
  );
}
