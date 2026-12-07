"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect } from "react";
import { emitBookingSuccess } from "./booking-events";

const NAMESPACE = "discovery";

/** Cal.com inline embed (official @calcom/embed-react). Unstyled wrapper. */
export function CalcomEmbed({ calLink }: { calLink: string }) {
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const cal = await getCalApi({ namespace: NAMESPACE });
      if (cancelled) return;
      cal("on", {
        action: "bookingSuccessfulV2",
        callback: (event: CustomEvent<{ data?: { eventTypeId?: unknown } }>) => {
          const id = event.detail?.data?.eventTypeId;
          emitBookingSuccess({ provider: "calcom", eventTypeId: typeof id === "number" ? id : null });
        },
      });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return <Cal namespace={NAMESPACE} calLink={calLink} config={{ layout: "month_view" }} />;
}
