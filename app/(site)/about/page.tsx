import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";

const SLUG = "about";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "About Anita Lee | Speaker, Author, Business Consultant", path: "/about" });
}

export default function AboutPage() {
  return <CmsPage slug={SLUG} title="About Anita Lee" />;
}
