import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { LivePreview } from "@/components/site/live-preview";
import { SignupPopup } from "@/components/forms/signup-popup";
import { fetchPublic } from "@/lib/content/fetch";
import { SITE_SETTINGS_QUERY } from "@/lib/content/queries";
import type { SiteSettings } from "@/lib/content/types";

/** Public marketing pages: header and footer navigation. Kept out of /studio. */
export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await fetchPublic<SiteSettings>(SITE_SETTINGS_QUERY);
  return (
    <>
      <SiteHeader settings={settings} />
      <main id="main">{children}</main>
      <SiteFooter settings={settings} />
      <SignupPopup />
      <LivePreview />
    </>
  );
}
