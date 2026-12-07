import { DEFAULT_SOCIAL, isLiveSocialUrl } from "@/components/site/nav-links";
import type { SiteSettings } from "@/lib/content/types";
import { siteGraph } from "@/lib/seo/schema";
import { JsonLd } from "./json-ld";

/** Live social profile URLs: Studio's list when Sanity is set up, else the verified default (YouTube). */
export function liveSameAs(settings: SiteSettings | null): string[] {
  const social = settings ? (settings.socialLinks ?? []) : DEFAULT_SOCIAL;
  return social.map((s) => s.url).filter(isLiveSocialUrl);
}

/** WebSite + ProfessionalService on every public page (docs/seo-plan.md 4, "Site-wide"). */
export function SiteJsonLd({ settings }: { settings: SiteSettings | null }) {
  return <JsonLd nodes={siteGraph(liveSameAs(settings))} />;
}
