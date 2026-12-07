import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";
import { CheckoutButton } from "@/components/commerce/checkout-button";
import { Needed } from "@/components/content/needed";
import { SignupForm } from "@/components/forms/signup-form";

const SLUG = "clinician-to-ceo";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Clinician to CEO: The MedSpa Profit Plan Challenge", path: "/clinician-to-ceo" });
}

export default function ChallengePage() {
  return (
    <CmsPage slug={SLUG} title="Clinician to CEO">
      <section aria-labelledby="register">
        <h2 id="register">Register</h2>
        {/* Stripe Checkout replaces Square. Prices live in Stripe (env STRIPE_PRICE_CHALLENGE_GA / _VIP), never in code. */}
        <Needed>challenge format, dates and confirmed prices (intake Q1: General Admission $97 / VIP $197 still current?)</Needed>
        <h3>General Admission</h3>
        <CheckoutButton offer="challenge:ga" label="Register: General Admission" />
        <h3>VIP (includes live Q&amp;A)</h3>
        <CheckoutButton offer="challenge:vip" label="Register: VIP" />
      </section>
      <section aria-labelledby="challenge-updates">
        <h2 id="challenge-updates">Not ready yet?</h2>
        <SignupForm formLocation="challenge_page" leadSource="challenge" buttonLabel="Get challenge updates" />
      </section>
    </CmsPage>
  );
}
