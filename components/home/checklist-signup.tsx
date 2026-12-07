import { SignupForm } from "@/components/forms/signup-form";
import { Seal } from "@/components/rings/seal";
import { CHECKLIST_RESOURCE_SLUG, type HomeContent } from "@/lib/home/content";

/** Checklist signup (5.1 §8), paper room. */
export function ChecklistSignup({ signup }: { signup: HomeContent["signup"] }) {
  return (
    <section aria-labelledby="signup-heading" className="room">
      <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
        <div className="col-span-4 md:col-span-8 lg:col-span-3 lg:col-start-2">
          <Seal size={96} />
        </div>
        <div className="col-span-4 mt-6 md:col-span-8 lg:col-span-6 lg:col-start-6 lg:mt-0">
          <h2 id="signup-heading" className="text-h2 font-semibold">
            {signup.heading}
          </h2>
          <p className="mt-4 max-w-[56ch]">{signup.body}</p>
          <div className="mt-10 max-w-[34rem]">
            <SignupForm
              formLocation="inline_page"
              leadSource="checklist"
              resourceSlug={CHECKLIST_RESOURCE_SLUG}
              askInterest
              buttonLabel={signup.buttonLabel}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
