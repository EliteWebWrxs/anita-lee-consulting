import type { Metadata } from "next";
import { ArrowLink, ButtonLink } from "@/components/ui/button";
import { BOOK } from "@/lib/pages/book";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = privateMetadata("You're booked");

/** `/book/confirmed` (noindex): Cal.com's fallback redirect after booking (design-spec 5.8). */
export default function BookConfirmedPage() {
  const { confirmed } = BOOK;
  return (
      <div className="wrap max-w-[560px] py-16 text-center">
        <h1 className="text-h1 font-semibold">{confirmed.heading}</h1>
        <p className="mt-5">{confirmed.body}</p>
        <p className="mt-8 text-ink-muted">{confirmed.wait}</p>
        <div className="mt-8 flex flex-col items-center gap-4">
          <ButtonLink href={confirmed.primary.href} variant="secondary" size="lg">
            {confirmed.primary.label}
          </ButtonLink>
          <ArrowLink href={confirmed.home.href}>{confirmed.home.label}</ArrowLink>
        </div>
      </div>
  );
}
