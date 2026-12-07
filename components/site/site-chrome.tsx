import { ConsentBanner } from "@/components/analytics/consent-banner";
import { SignupPopup } from "@/components/forms/signup-popup";
import { SiteJsonLd } from "@/components/seo/site-json-ld";
import { LivePreview } from "@/components/site/live-preview";
import { fetchPublic } from "@/lib/content/fetch";
import { SITE_SETTINGS_QUERY } from "@/lib/content/queries";
import type { SiteSettings } from "@/lib/content/types";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Header, footer, consent banner and preview tools shared by public page layouts. */
export async function SiteChrome({
  children,
  headerTone = "light",
  speakerStrip = false,
  popup = true,
}: {
  children: React.ReactNode;
  headerTone?: "light" | "dark";
  speakerStrip?: boolean;
  popup?: boolean;
}) {
  const settings = await fetchPublic<SiteSettings>(SITE_SETTINGS_QUERY);
  return (
    <>
      <SiteHeader settings={settings} tone={headerTone} speakerStrip={speakerStrip} />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <SiteJsonLd settings={settings} />
      <ConsentBanner />
      {popup && <SignupPopup />}
      <LivePreview />
    </>
  );
}
