"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Needed } from "@/components/content/needed";
import { RingSpinner } from "@/components/rings/ring-spinner";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { track } from "@/lib/analytics/events";
import { onBookingSuccess } from "./booking-events";
import { CalcomEmbed } from "./calcom-embed";
import { CalendlyEmbed } from "./calendly-embed";
import { Alert } from "@/components/ui/alert";

/**
 * The one booking component (docs/design-spec.md 4.12). Provider via
 * NEXT_PUBLIC_BOOKING_PROVIDER ("calcom" default, "calendly" stub). Reserves
 * its height (no layout shift), shows a loading line, and after 8 s without
 * the calendar shows the content's fallback with a direct Cal.com link.
 * analytics: book_call_open on mount (the /book page embed), book_call on
 * the provider's booking-success message (./booking-events). Discovery calls only.
 */
const PROVIDER = process.env.NEXT_PUBLIC_BOOKING_PROVIDER === "calendly" ? "calendly" : "calcom";
const CAL_LINK = process.env.NEXT_PUBLIC_CALCOM_BOOKING_LINK?.trim();
const CALENDLY_URL = process.env.NEXT_PUBLIC_CALENDLY_BOOKING_URL?.trim();
const CAL_LINK_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const PLACEHOLDER = /replace|your-/i;
const TIMEOUT_MS = 8000;

/** Copy: docs/content/pages/book.md and design-spec 4.12. */
export const BOOKING_COPY = {
  privacy: "Please don't include patient information or your own health information in your answers.",
  loading: "Loading Anita's calendar…",
  trouble: "Having trouble? Email",
  failed: "The calendar didn't load. Book on Cal.com instead, or send a message and Anita will reply with times.",
  bookOnCal: "Book on Cal.com",
  sendMessage: "Send a message",
  booked: "You're booked. A confirmation is on its way to your inbox. If something comes up, use the link in that email to reschedule.",
  email: "info@anitaleeconsulting.com",
} as const;

export function BookingEmbed() {
  useEffect(() => {
    track("book_call_open", { call_type: "discovery", form_location: "book_page" });
    return onBookingSuccess((detail) =>
      track("book_call", { call_type: "discovery", booking_source: detail.provider === "calendly" ? "calendly" : "cal_com" }),
    );
  }, []);

  return (
    <div>
      <Alert>
        <Icon name="info" className="mt-0.5" />
        <span>{BOOKING_COPY.privacy}</span>
      </Alert>
      <div className="mt-6">
        <Provider />
      </div>
    </div>
  );
}

function Provider() {
  if (PROVIDER === "calendly") {
    return CALENDLY_URL?.startsWith("https://calendly.com/") && !PLACEHOLDER.test(CALENDLY_URL) ? (
      <CalendlyEmbed url={CALENDLY_URL} />
    ) : (
      <Needed>NEXT_PUBLIC_CALENDLY_BOOKING_URL</Needed>
    );
  }
  if (!CAL_LINK || !CAL_LINK_PATTERN.test(CAL_LINK) || PLACEHOLDER.test(CAL_LINK)) {
    return (
      <Frame>
        <div className="p-6">
          <Needed>NEXT_PUBLIC_CALCOM_BOOKING_LINK, e.g. username/discovery-call: the booking calendar isn&apos;t connected yet</Needed>
        </div>
      </Frame>
    );
  }
  return <CalcomFrame calLink={CAL_LINK} />;
}

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="relative min-h-[700px] w-full border border-line bg-white lg:min-h-[640px]">{children}</div>;
}

function CalcomFrame({ calLink }: { calLink: string }) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [booked, setBooked] = useState(false);
  const ready = useCallback(() => setStatus("ready"), []);
  const failed = useCallback(() => setStatus("failed"), []);

  useEffect(() => {
    const timer = window.setTimeout(() => setStatus((s) => (s === "loading" ? "failed" : s)), TIMEOUT_MS);
    const off = onBookingSuccess(() => setBooked(true));
    return () => {
      window.clearTimeout(timer);
      off();
    };
  }, []);

  const href = `https://cal.com/${calLink}`;
  return (
    <>
      <Frame>
        {status !== "failed" && (
          <div className={status === "loading" ? "invisible" : ""}>
            <CalcomEmbed calLink={calLink} onReady={ready} onFailed={failed} />
          </div>
        )}
        {status === "loading" && (
          <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
            <RingSpinner size={32} />
            <p className="font-semibold">{BOOKING_COPY.loading}</p>
            <p className="text-small text-ink-muted">
              {BOOKING_COPY.trouble}{" "}
              <a href={`mailto:${BOOKING_COPY.email}`} className="inline-link">
                {BOOKING_COPY.email}
              </a>
            </p>
          </div>
        )}
        {status === "failed" && (
          <div role="alert" className="flex flex-col items-start gap-6 p-6 md:p-10">
            <p className="max-w-[52ch]">{BOOKING_COPY.failed}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href={href} className={buttonClass({ size: "lg" })}>
                {BOOKING_COPY.bookOnCal}
              </a>
              <Link href="/contact" className={buttonClass({ variant: "secondary", size: "lg" })}>
                {BOOKING_COPY.sendMessage}
              </Link>
            </div>
          </div>
        )}
      </Frame>
      <p role="status" className="mt-3 text-small">
        {booked ? BOOKING_COPY.booked : null}
      </p>
    </>
  );
}
