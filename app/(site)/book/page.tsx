import Link from "next/link";
import { CmsPage, cmsPageMetadata } from "@/components/content/cms-page";
import { BookingEmbed } from "@/components/booking/booking-embed";

const SLUG = "book";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, { title: "Book a Discovery Call", path: "/book" });
}

export default function BookPage() {
  return (
    <CmsPage slug={SLUG} title="Book a discovery call">
      <section aria-labelledby="calendar">
        <h2 id="calendar">Choose a time</h2>
        <p>
          The booking form asks a few questions about your business. Please don’t include patient information or your
          own health information.
        </p>
        <BookingEmbed />
        <p>
          Prefer to write? <Link href="/contact">Contact us</Link>.
        </p>
      </section>
    </CmsPage>
  );
}
