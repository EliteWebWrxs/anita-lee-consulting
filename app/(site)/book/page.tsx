import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookingEmbed } from "@/components/booking/booking-embed";
import { ContentText } from "@/components/content/needed";
import { CheckList } from "@/components/page/check-list";
import { JsonLd } from "@/components/seo/json-ld";
import { isRenderable } from "@/lib/content/needed";
import { BOOK } from "@/lib/pages/book";
import { pageMetadata } from "@/lib/seo/metadata";
import { webPage } from "@/lib/seo/schema";

const PATH = "/book";

export function generateMetadata(): Metadata {
  return pageMetadata({ ...BOOK.seo, path: PATH });
}

/** Book a call (docs/design-spec.md 5.8). No popup and no other CTA on this page. */
export default function BookPage() {
  const { hero, speaking } = BOOK;
  return (
    <>
      <JsonLd nodes={[webPage({ path: PATH, name: BOOK.seo.title, description: BOOK.seo.description })]} />
      <section aria-labelledby="book-hero" className="room">
        <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <h1 id="book-hero" className="text-h1 font-semibold">
                {hero.heading}
              </h1>
              <p className="mt-5 max-w-[46ch] text-h4">
                <ContentText text={hero.subhead} />
                {isRenderable(hero.cost) && (
                  <>
                    {" "}
                    <ContentText text={hero.cost} />
                  </>
                )}
              </p>
              <h2 className="mt-8 text-h4 font-semibold">{hero.expect.heading}</h2>
              <CheckList items={hero.expect.items} className="mt-4 text-small" />
              <div className="relative mt-8 hidden aspect-[4/5] w-[240px] lg:block">
                <Image src="/images/anita-doorway.jpg" alt={hero.imageAlt} fill sizes="240px" className="object-cover object-[50%_20%]" />
              </div>
            </div>
          </div>
          <div className="col-span-4 mt-10 md:col-span-8 lg:col-span-8 lg:col-start-5 lg:mt-0">
            <BookingEmbed />
            <p className="mt-6 text-small">
              {speaking.lead}{" "}
              <Link href={speaking.href} className="inline-link">
                {speaking.label}
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
