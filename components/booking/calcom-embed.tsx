"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect } from "react";
import { emitBookingSuccess } from "./booking-events";

const NAMESPACE = "discovery";

/** Cal.com inline embed (official @calcom/embed-react), themed to the brand teal (4.12). */
export function CalcomEmbed({ calLink, onReady, onFailed }: { calLink: string; onReady: () => void; onFailed: () => void }) {
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const cal = await getCalApi({ namespace: NAMESPACE });
      if (cancelled) return;
      cal("ui", { theme: "light", cssVarsPerTheme: { light: { "cal-brand": "#236672" }, dark: { "cal-brand": "#7fd9e4" } } });
      cal("on", { action: "linkReady", callback: () => onReady() });
      cal("on", { action: "linkFailed", callback: () => onFailed() });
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
  }, [onReady, onFailed]);

  return <Cal namespace={NAMESPACE} calLink={calLink} config={{ layout: "month_view", theme: "light" }} style={{ width: "100%", minHeight: "100%" }} />;
}
