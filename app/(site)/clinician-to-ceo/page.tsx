import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";
import { Needed } from "@/components/content/needed";

const SLUG = "clinician-to-ceo";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Clinician to CEO: The MedSpa Profit Plan Challenge", path: "/clinician-to-ceo" });
}

export default function ChallengePage() {
  return (
    <CmsPage slug={SLUG} title="Clinician to CEO">
      <section aria-labelledby="register">
        <h2 id="register">Register</h2>
        {/* Stripe Checkout or free signup replaces Square in phase 4 (docs/integrations.md). */}
        <Needed>challenge format, dates and price (intake Q1); registration is connected in phase 4</Needed>
      </section>
    </CmsPage>
  );
}
