import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";

const SLUG = "disclaimer";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Disclaimer", path: "/disclaimer" });
}

export default function DisclaimerPage() {
  return <CmsPage slug={SLUG} title="Disclaimer" />;
}
