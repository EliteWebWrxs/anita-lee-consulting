import Link from "next/link";
import type { FreeResource } from "@/lib/content/types";
import { routes } from "@/lib/routes";
import { Needed } from "./needed";
import { RichText } from "./rich-text";
import { SanityImage } from "./sanity-image";

/**
 * No-nav landing page body for a free resource. One job: the resource (and
 * its signup). Only a small "back" link to the hub (docs/seo-plan.md 2.2).
 */
export function ResourceLanding({
  resource,
  fallbackTitle,
  children,
}: {
  resource: FreeResource | null;
  fallbackTitle: string;
  children?: React.ReactNode;
}) {
  return (
    <article>
      <p>
        <Link href={routes.resourcesIndex()}>← All free resources</Link>
      </p>
      <h1>{resource?.headline ?? resource?.title ?? fallbackTitle}</h1>
      {resource?.subheadline && <p>{resource.subheadline}</p>}
      <SanityImage image={resource?.image} priority sizes="(max-width: 720px) 100vw, 720px" />
      {resource?.benefits && resource.benefits.length > 0 && (
        <section aria-labelledby="benefits">
          <h2 id="benefits">What you get</h2>
          <ul>
            {resource.benefits.map((benefit) => (
              <li key={benefit}>{benefit}</li>
            ))}
          </ul>
        </section>
      )}
      {resource?.body ? (
        <RichText value={resource.body} />
      ) : (
        <Needed>landing page copy in Sanity: what it is, who it is for, what you get, limits</Needed>
      )}
      {children}
      <SignupStub heading={resource?.formHeading} buttonLabel={resource?.buttonLabel} consent={resource?.consentText} />
    </article>
  );
}

/** Email signup placeholder. Mailchimp (double opt-in, tags) is connected in phase 4 via /api/subscribe. */
function SignupStub({
  heading,
  buttonLabel,
  consent,
}: {
  heading: string | null | undefined;
  buttonLabel: string | null | undefined;
  consent: string | null | undefined;
}) {
  return (
    <section aria-labelledby="signup">
      <h2 id="signup">{heading ?? "Get it by email"}</h2>
      <form>
        <p>
          <label htmlFor="signup-email">Email</label>
          <input id="signup-email" name="email" type="email" autoComplete="email" disabled />
        </p>
        <button type="submit" disabled>
          {buttonLabel ?? "Send it to me"}
        </button>
      </form>
      <Needed>email signup is connected in phase 4 (Mailchimp)</Needed>
      {consent ? <p>{consent}</p> : <Needed>consent text under the form</Needed>}
    </section>
  );
}
