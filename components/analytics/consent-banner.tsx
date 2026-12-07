"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { buttonClass } from "@/components/ui/button";
import { track } from "@/lib/analytics/events";
import { CONSENT_COPY, FOOTER_COPY } from "@/lib/content/microcopy";
import { CONSENT_COOKIE, OPEN_CONSENT_EVENT, readConsent, type ConsentChoice } from "./consent";

type Gtag = (command: "consent", action: "update", params: Record<string, string>) => void;

function saveConsent(choice: ConsentChoice) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${choice}; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax${secure}`;
  document.documentElement.dataset.consent = choice;
  (window as Window & { gtag?: Gtag }).gtag?.("consent", "update", { analytics_storage: choice });
  // Sent only when granted (track() is a no-op without consent).
  track("consent_update", { analytics: choice });
}

/**
 * Cookie banner + "Your privacy choices" settings (docs/design-spec.md 4.11).
 * Always in the HTML; hidden by CSS when <html data-consent> is set, so it
 * never pops in late or shifts the page. Not modal, focus not moved.
 */
export function ConsentBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [toast, setToast] = useState(false);
  const settings = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = () => {
      setAnalytics(readConsent(document.cookie) === "granted");
      settings.current?.showModal();
    };
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(false), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const choose = (choice: ConsentChoice) => {
    saveConsent(choice);
    setDismissed(true);
  };

  return (
    <>
      {!dismissed && (
        <section
          aria-label={CONSENT_COPY.regionLabel}
          className="consent-banner fixed inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto z-(--z-consent) border-t border-line bg-paper px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink shadow-[var(--shadow-sheet)] md:bottom-6 md:left-6 md:max-w-[560px] md:border md:p-6"
        >
          <p className="text-small text-ink">
            {CONSENT_COPY.text}{" "}
            <Link href="/privacy" className="inline-link">
              {CONSENT_COPY.privacyLink}
            </Link>
          </p>
          <div className="mt-3 flex gap-2 sm:gap-3">
            <button type="button" className={buttonClass({ variant: "secondary", className: "min-w-0 flex-1 px-3 sm:px-6.5" })} onClick={() => choose("denied")}>
              {CONSENT_COPY.deny}
            </button>
            <button type="button" className={buttonClass({ variant: "secondary", className: "min-w-0 flex-1 px-3 sm:px-6.5" })} onClick={() => choose("granted")}>
              {CONSENT_COPY.allow}
            </button>
          </div>
        </section>
      )}

      <dialog
        ref={settings}
        aria-labelledby="privacy-choices-heading"
        className="consent-settings m-0 mt-auto max-h-[90dvh] overflow-y-auto w-full max-w-none bg-paper p-6 text-ink backdrop:bg-ink/40 md:m-auto md:max-w-[480px]"
      >
        <form
          method="dialog"
          onSubmit={() => {
            saveConsent(analytics ? "granted" : "denied");
            setDismissed(true);
            setToast(true);
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <h2 id="privacy-choices-heading" className="text-h3 font-semibold">
              {CONSENT_COPY.settingsHeading}
            </h2>
            <button
              type="button"
              className="-mt-2 -mr-3 inline-flex size-12 shrink-0 items-center justify-center"
              aria-label={CONSENT_COPY.close}
              onClick={() => settings.current?.close()}
            >
              <Icon name="close" size={24} />
            </button>
          </div>
          <p className="mt-3 text-small">{CONSENT_COPY.settingsBody}</p>
          <div className="mt-4 flex min-h-14 items-center justify-between border-y border-line">
            <span id="analytics-toggle-label" className="font-semibold">
              {CONSENT_COPY.toggleLabel}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={analytics}
              aria-labelledby="analytics-toggle-label"
              onClick={() => setAnalytics((v) => !v)}
              className="inline-flex min-h-12 items-center gap-3"
            >
              <span className="text-small font-semibold" aria-hidden="true">
                {analytics ? "On" : "Off"}
              </span>
              <span
                aria-hidden="true"
                className={`relative h-8 w-[52px] rounded-pill border-[1.5px] transition-colors duration-(--d-fast) ${analytics ? "border-teal bg-teal" : "border-ink-muted bg-line"}`}
              >
                <span
                  className={`absolute top-1/2 size-6 -translate-y-1/2 rounded-full transition-[left] duration-(--d-fast) ${analytics ? "left-[22px] bg-white" : "left-[2px] bg-ink-muted"}`}
                />
              </span>
            </button>
          </div>
          <button type="submit" className={buttonClass({ variant: "primary", className: "mt-6 w-full md:w-auto" })}>
            {CONSENT_COPY.save}
          </button>
        </form>
      </dialog>

      <p role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-(--z-toast) flex justify-center">
        {toast && <span className="bg-ink px-4 py-3 text-small text-paper">{CONSENT_COPY.saved}</span>}
      </p>
    </>
  );
}

/** Footer link that reopens the settings (4.2 legal row). */
export function PrivacyChoicesButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      {FOOTER_COPY.privacyChoices}
    </button>
  );
}
