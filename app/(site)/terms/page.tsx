import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";

const SLUG = "terms";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Terms of Use", path: "/terms" });
}

export default function TermsPage() {
  return <CmsPage slug={SLUG} title="Terms of Use" />;
}
