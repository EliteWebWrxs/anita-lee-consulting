"use client";

/**
 * Calendly adapter: STUB. Kept so switching providers is one env change
 * plus finishing this file (inline widget script + the
 * `calendly.event_scheduled` postMessage -> emitBookingSuccess).
 * Calendly needs the Standard plan for reminders and integrations.
 */
export function CalendlyEmbed({ url }: { url: string }) {
  return (
    <p>
      <a href={url}>Choose a time on Calendly</a> [NEEDED: Calendly inline embed is not built; Cal.com is the chosen tool]
    </p>
  );
}
