import Link from "next/link";
import type { FreeResource } from "@/lib/content/types";
import { routes } from "@/lib/routes";
import { SignupForm } from "@/components/forms/signup-form";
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
      <section aria-label="Sign up">
        {resource?.slug ? (
          <SignupForm
            formLocation="resource_landing"
            resourceSlug={resource.slug}
            heading={resource.formHeading ?? "Get it by email"}
            buttonLabel={resource.buttonLabel ?? "Send it to me"}
            consent={resource.consentText}
          />
        ) : (
          <Needed>free resource document in Sanity (slug and Mailchimp tag)</Needed>
        )}
      </section>
    </article>
  );
}
