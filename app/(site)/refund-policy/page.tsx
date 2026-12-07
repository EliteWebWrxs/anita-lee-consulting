import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";

const SLUG = "refund-policy";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Refund Policy", path: "/refund-policy" });
}

export default function RefundPolicyPage() {
  return <CmsPage slug={SLUG} title="Refund Policy" />;
}
