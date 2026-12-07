import Link from "next/link";
import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";

const SLUG = "consulting";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Business Consulting for Clinicians and Healthcare Teams", path: "/consulting" });
}

export default function ConsultingPage() {
  return (
    <CmsPage slug={SLUG} title="Consulting">
      <p>
        <Link href="/book">Book a discovery call</Link>
      </p>
    </CmsPage>
  );
}
