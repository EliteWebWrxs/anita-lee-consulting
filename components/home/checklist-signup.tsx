import { SignupForm } from "@/components/forms/signup-form";
import { Seal } from "@/components/rings/seal";
import { CHECKLIST_RESOURCE_SLUG, type HomeContent } from "@/lib/home/content";

/** Checklist signup (5.1 §8), paper room. */
export function ChecklistSignup({ signup }: { signup: HomeContent["signup"] }) {
  return (
    <section aria-labelledby="signup-heading" className="room">
      <div className="wrap grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <Seal size={80} />
          <h2 id="signup-heading" className="mt-6 text-h2 font-semibold">
            {signup.heading}
          </h2>
          <p className="mt-4 max-w-[48ch]">{signup.body}</p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="max-w-[34rem] bg-white p-6 md:p-8">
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
