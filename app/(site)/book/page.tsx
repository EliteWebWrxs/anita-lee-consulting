import Link from "next/link";
import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";
import { Needed } from "@/components/content/needed";

const SLUG = "book";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Book a Discovery Call", path: "/book" });
}

export default function BookPage() {
  return (
    <CmsPage slug={SLUG} title="Book a discovery call">
      <section aria-labelledby="calendar">
        <h2 id="calendar">Choose a time</h2>
        {/* Booking embed loads here only (Cal.com vs Calendly pending). analytics: book_call_open / book_call. */}
        <Needed>booking tool decision (Cal.com or Calendly) and intake questions</Needed>
        <p>
          Prefer to write? <Link href="/contact">Contact us</Link>.
        </p>
      </section>
    </CmsPage>
  );
}
