import type { Metadata } from "next";
import Image from "next/image";
import { ContentText } from "@/components/content/needed";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { JsonLd } from "@/components/seo/json-ld";
import { ArrowLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { FOOTER_COPY } from "@/lib/content/microcopy";
import { isRenderable, isSlotRenderable } from "@/lib/content/needed";
import { contactRoleFromQuery } from "@/lib/forms/inquiry-fields";
import { CONTACT } from "@/lib/pages/contact";
import { pageMetadata } from "@/lib/seo/metadata";
import { webPage } from "@/lib/seo/schema";

const PATH = "/contact";

export function generateMetadata(): Metadata {
  return pageMetadata({ ...CONTACT.seo, path: PATH });
}

/** Contact (docs/design-spec.md 5.9). `?type=organization` (from /consulting) preselects "Healthcare organization". */
export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const { type } = await searchParams;
  const role = contactRoleFromQuery(type);
  const { hero, direct } = CONTACT;

  return (
    <>
      <JsonLd nodes={[webPage({ path: PATH, name: CONTACT.seo.title, description: CONTACT.seo.description }, "ContactPage")]} />
      <section aria-labelledby="contact-hero" className="pt-10 pb-8 lg:pt-14 lg:pb-10">
        <div className="wrap max-w-[48rem] text-center">
          <h1 id="contact-hero" className="text-h1 font-semibold">{hero.heading}</h1>
          <p className="mt-5 text-h4">{hero.subhead}</p>
          {isSlotRenderable(hero.reply) && (
            <p className="mx-auto mt-3 max-w-[52ch] text-small text-fg-muted"><ContentText text={hero.reply} /></p>
          )}
        </div>
      </section>

      <section aria-label="Contact options" data-tone="mist" className="py-8 lg:py-12">
        <div className="wrap grid items-start gap-6 lg:max-w-[72rem] lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-8">
            <QuickRoutes className="mb-6 border border-line bg-white p-5 sm:p-8 lg:hidden" />
            <section aria-labelledby="contact-form-heading" className="border border-line border-t-2 border-t-teal bg-white p-5 sm:p-8">
              <h2 id="contact-form-heading" className="mb-6 text-h3 font-semibold">Send a message</h2>
              <InquiryForm kind="contact" defaults={role ? { role } : undefined} />
            </section>
          </div>

          <aside className="min-w-0 space-y-6 lg:col-span-4">
            <QuickRoutes className="hidden border border-line bg-white p-6 lg:block" />
            <section aria-labelledby="contact-direct" className="border border-line bg-white p-5 sm:p-6">
              <h2 id="contact-direct" className="text-h3 font-semibold">{direct.heading}</h2>
              <ul className="mt-4 border-t border-line text-ui">
                <li className="border-b border-line">
                  <a href={`mailto:${direct.email}`} className="flex min-h-14 items-center py-3 font-semibold text-teal hover:underline">
                    {direct.email}
                  </a>
                </li>
                <li className="border-b border-line">
                  <a href={direct.phone.href} className="flex min-h-14 items-center py-3 font-semibold text-teal hover:underline">
                    {direct.phone.label}
                  </a>
                </li>
                <li className="border-b border-line">
                  <a href={direct.youtube.href} className="flex min-h-14 items-start gap-3 py-3 font-semibold text-teal hover:underline">
                    <Icon name="youtube" className="mt-0.5" />
                    <span className="min-w-0">
                      {direct.youtube.label}
                      <span className="sr-only"> {FOOTER_COPY.youtubeSuffix}</span>
                    </span>
                  </a>
                </li>
                <li className="border-b border-line">
                  <a href={direct.instagram.href} className="flex min-h-14 items-start gap-3 py-3 font-semibold text-teal hover:underline">
                    <Icon name="instagram" className="mt-0.5" />
                    <span className="min-w-0">
                      {direct.instagram.label}
                      <span className="sr-only"> {FOOTER_COPY.instagramSuffix}</span>
                    </span>
                  </a>
                </li>
                {isRenderable(direct.social) && (
                  <li className="pt-3"><ContentText text={direct.social} /></li>
                )}
              </ul>
              <div className="relative mt-6 aspect-[3/2] overflow-hidden">
                <Image src="/images/anita-office-journal.jpg" alt={hero.imageAlt} fill sizes="(min-width: 1024px) 320px, (min-width: 768px) 640px, 100vw" className="object-cover object-[50%_35%]" />
              </div>
            </section>
          </aside>
        </div>
      </section>
    </>
  );
}

function QuickRoutes({ className }: { className?: string }) {
  const { routes } = CONTACT;
  return (
    <nav aria-label={routes.heading} className={className}>
      <h2 className="text-h3 font-semibold">{routes.heading}</h2>
      <ul className="mt-4 border-t border-line text-ui">
        {routes.items.map((item) => (
          <li key={item.link.href} className="border-b border-line py-4">
            <p className="font-semibold">{item.lead}</p>
            {item.text && <p className="mt-1 text-small text-ink-muted">{item.text}</p>}
            <ArrowLink href={item.link.href} className="mt-2 text-ui">
              {item.link.label}
            </ArrowLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
