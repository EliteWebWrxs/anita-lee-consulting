"use client";

import { CalcomEmbed } from "./calcom-embed";
import { CalendlyEmbed } from "./calendly-embed";

/**
 * The one booking component. Provider via NEXT_PUBLIC_BOOKING_PROVIDER
 * ("calcom" default, "calendly" stub). Always shows a plain link fallback
 * so booking still works if the embed script is blocked.
 * analytics: book_call via onBookingSuccess (./booking-events).
 */
const PROVIDER = process.env.NEXT_PUBLIC_BOOKING_PROVIDER === "calendly" ? "calendly" : "calcom";
const CAL_LINK = process.env.NEXT_PUBLIC_CALCOM_BOOKING_LINK?.trim();
const CALENDLY_URL = process.env.NEXT_PUBLIC_CALENDLY_BOOKING_URL?.trim();
const CAL_LINK_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const PLACEHOLDER = /replace|your-/i;

export function BookingEmbed() {
  if (PROVIDER === "calendly") {
    return CALENDLY_URL?.startsWith("https://calendly.com/") && !PLACEHOLDER.test(CALENDLY_URL) ? (
      <CalendlyEmbed url={CALENDLY_URL} />
    ) : (
      <p>[NEEDED: NEXT_PUBLIC_CALENDLY_BOOKING_URL]</p>
    );
  }
  if (!CAL_LINK || !CAL_LINK_PATTERN.test(CAL_LINK) || PLACEHOLDER.test(CAL_LINK)) {
    return <p>[NEEDED: NEXT_PUBLIC_CALCOM_BOOKING_LINK, e.g. username/discovery-call] The booking calendar isn’t connected yet.</p>;
  }
  return (
    <>
      <CalcomEmbed calLink={CAL_LINK} />
      <p>
        Calendar not loading? <a href={`https://cal.com/${CAL_LINK}`}>Book on Cal.com</a>.
      </p>
    </>
  );
}
