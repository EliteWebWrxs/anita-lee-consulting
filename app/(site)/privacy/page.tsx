import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";

const SLUG = "privacy";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Privacy Policy", path: "/privacy" });
}

export default function PrivacyPage() {
  return <CmsPage slug={SLUG} title="Privacy Policy" />;
}
