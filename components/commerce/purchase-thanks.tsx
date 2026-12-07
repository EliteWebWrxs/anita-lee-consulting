import { ButtonLink } from "@/components/ui/button";
import { PURCHASE_THANKS } from "@/lib/pages/thanks";
import { memberRoutes } from "@/lib/routes";

/**
 * Checkout success page body (docs/design-spec.md 4.17, content
 * thanks-and-delivery.md). Deliberately does NOTHING with the order: no
 * Stripe call, no database read or write, no polling, no session id in the
 * URL. Access is granted only by the verified Stripe webhook, which also
 * queues the access email. GA4 `purchase` is sent by the server, not here.
 */
export function PurchaseThanks() {
  const copy = PURCHASE_THANKS;
  return (
    <div className="room">
      <div className="wrap max-w-[560px]">
        <h1 className="text-h2 font-semibold">{copy.heading}</h1>
        <p role="status" className="mt-4">
          {copy.body}
        </p>
        <h2 className="mt-10 text-h4 font-semibold">{copy.whatNowHeading}</h2>
        <ul className="mt-3 flex list-disc flex-col gap-2 pl-5">
          {copy.whatNow.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={memberRoutes.signIn(memberRoutes.dashboard())} size="lg" className="w-full sm:w-auto">
            {copy.signIn}
          </ButtonLink>
          <ButtonLink href="/" variant="secondary" size="lg" className="w-full sm:w-auto">
            {copy.home}
          </ButtonLink>
        </div>
        <p className="mt-8 text-small">
          {copy.help.lead}
          <a href={`mailto:${copy.help.email}`} className="inline-link">
            {copy.help.email}
          </a>
          {copy.help.tail}
        </p>
      </div>
    </div>
  );
}
