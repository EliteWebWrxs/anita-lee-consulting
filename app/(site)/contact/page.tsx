import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContentText } from "@/components/content/needed";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { JsonLd } from "@/components/seo/json-ld";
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
      <section aria-labelledby="contact-hero" className="room">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <h1 id="contact-hero" className="text-h1 font-semibold">
              {hero.heading}
            </h1>
            <p className="mt-5 max-w-[52ch] text-h4">
              {hero.subhead}
              {isSlotRenderable(hero.reply) && (
                <>
                  {" "}
                  <ContentText text={hero.reply} />
                </>
              )}
            </p>

            {/* Quick routes come first on mobile, beside the form on desktop. */}
            <QuickRoutes className="mt-10 lg:hidden" />

            <section aria-label="Send a message" className="mt-12">
              <InquiryForm kind="contact" defaults={role ? { role } : undefined} />
            </section>
          </div>

          <aside className="col-span-4 mt-14 md:col-span-8 lg:col-span-4 lg:col-start-9 lg:mt-0">
            <QuickRoutes className="hidden lg:block" />
            <section aria-labelledby="contact-direct" className="mt-0 lg:mt-12">
              <h2 id="contact-direct" className="text-h3 font-semibold">
                {direct.heading}
              </h2>
              <ul className="mt-4 border-t border-line">
                <li className="border-b border-line">
                  <a href={`mailto:${direct.email}`} className="flex min-h-12 items-center gap-3 font-semibold text-teal hover:underline">
                    {direct.email}
                  </a>
                </li>
                {isRenderable(direct.phone) && (
                  <li className="border-b border-line py-3">
                    <ContentText text={direct.phone} />
                  </li>
                )}
                <li className="border-b border-line">
                  <a href={direct.youtube.href} className="flex min-h-12 items-center gap-3 font-semibold text-teal hover:underline">
                    <Icon name="youtube" />
                    <span>
                      {direct.youtube.label}
                      <span className="sr-only"> {FOOTER_COPY.youtubeSuffix}</span>
                    </span>
                  </a>
                </li>
                {isRenderable(direct.social) && (
                  <li className="py-3">
                    <ContentText text={direct.social} />
                  </li>
                )}
              </ul>
            </section>
            <div className="relative mt-10 aspect-[4/3] w-full max-w-[360px]">
              <Image src="/images/anita-office-journal.jpg" alt={hero.imageAlt} fill sizes="360px" className="object-cover object-[50%_35%]" />
            </div>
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
      <ul className="mt-4 border-t border-line">
        {routes.items.map((item) => (
          <li key={item.link.href} className="border-b border-line py-3">
            <p className="font-semibold">{item.lead}</p>
            {item.text && <p className="mt-1 text-small text-ink-muted">{item.text}</p>}
            <Link href={item.link.href} className="arrow-link mt-1 min-h-12">
              <span>{item.link.label}</span>
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
