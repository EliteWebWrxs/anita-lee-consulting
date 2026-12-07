import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";
import { SpeakingInquiryForm } from "./inquiry-form";

const SLUG = "speaking";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Healthcare Leadership Speaker | Anita Lee", path: "/speaking" });
}

export default function SpeakingPage() {
  return (
    <CmsPage slug={SLUG} title="Speaking">
      <section aria-labelledby="inquiry">
        <h2 id="inquiry">Request availability</h2>
        <SpeakingInquiryForm />
      </section>
    </CmsPage>
  );
}
