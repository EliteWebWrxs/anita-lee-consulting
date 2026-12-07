import Image from "next/image";
import { ContentText } from "@/components/content/needed";
import { SignupForm } from "@/components/forms/signup-form";
import { Seal } from "@/components/rings/seal";
import { ArrowLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { isRenderable } from "@/lib/content/needed";
import type { FreeResource } from "@/lib/content/types";
import { RichText } from "./rich-text";
import { SanityImage } from "./sanity-image";

export type ResourceLandingCopy = {
  slug: string;
  eyebrow: string;
  heading: string;
  subhead: string;
  insideHeading: string;
  inside: readonly { label: string; text: string }[];
  insideNote?: string;
  button: string;
  body: readonly { label: string; text: string; review?: boolean }[];
  reviewNeeded: string;
  coverNeeded: string;
  madeByHeading: string;
  madeBy: string;
  photoAlt: string;
  aboutLink: { label: string; href: string };
  disclaimer: string;
};

/**
 * Free resource landing (docs/design-spec.md 4.16). Mobile: eyebrow, H1,
 * subhead, cover, what's inside, body, form, who made this, disclaimer.
 * Desktop: paper columns 1–7, a sticky deep-teal room in 8–12 with the cover
 * in its brass ring and "Who made this". One CTA: the signup.
 * Sanity fields override the typed copy when filled in.
 */
export function ResourceLanding({ resource, copy }: { resource: FreeResource | null; copy: ResourceLandingCopy }) {
  const heading = resource?.headline ?? copy.heading;
  const benefits = resource?.benefits?.length ? resource.benefits.map((text) => ({ label: "", text })) : copy.inside;

  const cover = (
    <div className="mx-auto w-full max-w-[400px]">
      <div className="relative flex aspect-square w-full items-center justify-center bg-teal-deep p-8 sm:p-10">
        <span aria-hidden="true" className="absolute inset-6 rounded-full border border-brass" />
        <div className="relative aspect-[4/5] w-full max-w-[280px]">
          {resource?.image ? (
            <SanityImage image={resource.image} priority sizes="280px" className="h-full w-full object-cover" />
          ) : (
            // Until the designed cover exists: a typographic cover from the page's own title and the seal.
            <div data-tone="paper" className="flex min-h-full flex-col justify-between bg-paper p-4 sm:p-6 text-ink shadow-[0_12px_32px_rgba(0,0,0,0.25)]">
              <div>
                <p className="eyebrow text-brass-ink">{copy.eyebrow}</p>
                <p className="mt-3 font-serif text-[1.625rem] leading-[1.1] font-semibold text-balance">{heading}</p>
              </div>
              <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
                <p className="arc-label text-[0.625rem] text-teal">Align · Build · Create</p>
                <Seal size={56} alt="" />
              </div>
            </div>
          )}
        </div>
      </div>
      {!resource?.image && isRenderable(copy.coverNeeded) && (
        <div className="mt-3 text-small"><ContentText text={copy.coverNeeded} /></div>
      )}
    </div>
  );

  const madeBy = (
    <section aria-labelledby="made-by" className="flex flex-col items-start gap-5 sm:flex-row sm:items-center lg:flex-col xl:flex-row">
      <Image src="/images/anita-desk-mirror.jpg" alt={copy.photoAlt} width={96} height={96} className="h-24 w-24 shrink-0 rounded-full object-cover object-[52%_30%]" />
      <div>
        <h2 id="made-by" className="text-small font-semibold">
          {copy.madeByHeading}
        </h2>
        <p className="mt-1 text-small">{copy.madeBy}</p>
        <ArrowLink href={copy.aboutLink.href} className="mt-2">
          {copy.aboutLink.label}
        </ArrowLink>
      </div>
    </section>
  );

  return (
    <div className="lg:grid lg:grid-cols-12">
      <div className="room lg:col-span-7">
        <div className="wrap lg:mr-0 lg:max-w-[720px] lg:pr-12">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="mt-2 max-w-[20ch] text-h1 font-semibold">{heading}</h1>
          <p className="mt-4 max-w-[54ch] text-[1.125rem]">{resource?.subheadline ?? copy.subhead}</p>

          <div className="mt-10 lg:hidden">{cover}</div>

          <section aria-labelledby="inside" className="mt-10">
            <h2 id="inside" className="text-h4 font-semibold">
              {copy.insideHeading}
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              {benefits.map((item) => (
                <li key={item.text} className="flex gap-3">
                  <Icon name="check" size={20} className="mt-0.5 shrink-0 text-teal" />
                  <span>
                    {item.label && <strong>{item.label}</strong>} {item.text}
                  </span>
                </li>
              ))}
            </ul>
            {copy.insideNote && isRenderable(copy.insideNote) && (
              <div className="mt-3">
                <ContentText text={copy.insideNote} />
              </div>
            )}
          </section>

          <div className="mt-10 border-t-2 border-teal bg-white p-6">
            {resource?.slug ? (
              <SignupForm
                formLocation="resource_landing"
                resourceSlug={resource.slug}
                heading={resource.formHeading}
                buttonLabel={resource.buttonLabel ?? copy.button}
                consent={resource.consentText}
              />
            ) : (
              <SignupForm formLocation="resource_landing" resourceSlug={copy.slug} buttonLabel={copy.button} />
            )}
          </div>

          <div className="mt-10 flex max-w-[60ch] flex-col gap-4">
            {resource?.body ? (
              <div className="prose">
                <RichText value={resource.body} />
              </div>
            ) : (
              copy.body.map((item) => (
                <p key={item.label}>
                  <strong>{item.label}</strong> {item.text}
                  {item.review && isRenderable(copy.reviewNeeded) && (
                    <>
                      {" "}
                      <ContentText text={copy.reviewNeeded} />
                    </>
                  )}
                </p>
              ))
            )}
          </div>

          <div className="mt-12 border-t border-line pt-8 lg:hidden">{madeBy}</div>

          <p className="mt-10 text-small">
            {isRenderable(copy.reviewNeeded) && (
              <>
                <ContentText text={copy.reviewNeeded} />{" "}
              </>
            )}
            {copy.disclaimer}
          </p>
        </div>
      </div>

      <aside data-tone="dark" aria-label={copy.madeByHeading} className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-0 flex min-h-dvh flex-col justify-center gap-12 px-6 py-12 xl:px-12">
          {cover}
          <div className="text-paper [&_p]:text-fog">{madeBy}</div>
        </div>
      </aside>
    </div>
  );
}

/**
 * Calculator and quiz landing (4.16): eyebrow, H1, intro, then the tool in a
 * full-width mist panel (max 1040 / 720 px). The signup lives in the result.
 */
export function ToolLanding({
  eyebrow,
  heading,
  intro,
  width,
  children,
}: {
  eyebrow: string;
  heading: string;
  intro: React.ReactNode;
  width: "wide" | "narrow";
  children: React.ReactNode;
}) {
  const max = width === "wide" ? "max-w-[1040px]" : "max-w-[720px]";
  return (
    <>
      <section className="room pb-10">
        <div className="wrap lg:max-w-[48rem]">
          <div>
            <p className="eyebrow lg:text-center">{eyebrow}</p>
            <h1 className="mt-2 max-w-[22ch] text-h1 font-semibold lg:mx-auto lg:text-center">{heading}</h1>
            <div className="mt-4 max-w-[60ch] lg:mx-auto">{intro}</div>
          </div>
        </div>
      </section>
      <section data-tone="mist" className="room">
        <div className="wrap">
          <div className={`lg:mx-auto ${max}`}>{children}</div>
        </div>
      </section>
    </>
  );
}
