"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Seal } from "@/components/rings/seal";
import { Icon } from "@/components/ui/icon";
import { track } from "@/lib/analytics/events";
import { SignupForm } from "./signup-form";
import { buttonClass } from "@/components/ui/button";

const DISMISS_KEY = "alc-popup-dismissed-until";
const HIDE_DAYS = 30;
const MOBILE_DELAY_MS = 45_000;
const MOBILE_SCROLL = 0.6;

/** Copy: docs/content/microcopy/forms-and-site.md, "Popup". */
const COPY = {
  label: "Free · Startup checklist",
  heading: "Before you go: the Clinician to CEO Startup Checklist",
  body: "The decisions, setup steps and questions to bring to your attorney and accountant, on one printable list.",
  button: "Email me the checklist",
  close: "Close",
  noThanks: "No thanks",
  success: "Check your inbox. Your checklist is on its way once you confirm.",
} as const;

/** Only /blog/* and /resources (4.10). Never home, challenge, book, checkout, thanks, auth or members. */
function allowedPath(pathname: string): boolean {
  return pathname === "/resources" || pathname === "/blog" || pathname.startsWith("/blog/");
}

function dismissedRecently(): boolean {
  try {
    return Number(localStorage.getItem(DISMISS_KEY) ?? 0) > Date.now();
  } catch {
    return true;
  }
}

/** Resolves once <html data-consent> is set (banner answered), so the popup never stacks on the banner. */
function whenConsentResolved(callback: () => void): () => void {
  const root = document.documentElement;
  if (root.dataset.consent) {
    callback();
    return () => {};
  }
  const observer = new MutationObserver(() => {
    if (root.dataset.consent) {
      observer.disconnect();
      callback();
    }
  });
  observer.observe(root, { attributes: true, attributeFilter: ["data-consent"] });
  return () => observer.disconnect();
}

/**
 * Signup popup (docs/design-spec.md 4.10). Mobile: a non-modal bottom sheet
 * after 45 s or 60% scroll. Desktop: a 400 px panel bottom-right on exit
 * intent. Hidden 30 days after dismissal. Off unless NEXT_PUBLIC_SIGNUP_POPUP=on.
 * analytics: popup_view on open, popup_dismiss on close.
 */
export function SignupPopup() {
  const pathname = usePathname();
  const [trigger, setTrigger] = useState<"popup_timed" | "popup_exit" | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SIGNUP_POPUP !== "on" || !allowedPath(pathname) || dismissedRecently()) return;
    const cleanups: (() => void)[] = [];
    const stopWaiting = whenConsentResolved(() => {
      const desktop = window.matchMedia("(min-width: 64rem) and (hover: hover)").matches;
      if (desktop) {
        const onLeave = (e: MouseEvent) => {
          if (e.clientY <= 0 && !e.relatedTarget) setTrigger((t) => t ?? "popup_exit");
        };
        document.addEventListener("mouseout", onLeave);
        cleanups.push(() => document.removeEventListener("mouseout", onLeave));
      } else {
        const timer = window.setTimeout(() => setTrigger((t) => t ?? "popup_timed"), MOBILE_DELAY_MS);
        const onScroll = () => {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          if (max > 0 && window.scrollY / max >= MOBILE_SCROLL) setTrigger((t) => t ?? "popup_timed");
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        cleanups.push(() => window.clearTimeout(timer), () => window.removeEventListener("scroll", onScroll));
      }
    });
    return () => {
      stopWaiting();
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  useEffect(() => {
    if (!trigger) return;
    track("popup_view", { popup_id: "startup_checklist", form_location: trigger });
    headingRef.current?.focus();
  }, [trigger]);

  const close = useCallback(() => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + HIDE_DAYS * 86_400_000));
    } catch {
      // Storage blocked: the popup simply may show again next visit.
    }
    if (trigger) track("popup_dismiss", { popup_id: "startup_checklist", form_location: trigger });
    setTrigger(null);
  }, [trigger]);

  useEffect(() => {
    if (!trigger) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [trigger, close]);

  if (!trigger) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="signup-popup-heading"
      className="signup-popup fixed inset-x-0 bottom-0 z-(--z-popup) max-h-[90vh] overflow-y-auto bg-paper p-6 text-ink shadow-[var(--shadow-sheet)] lg:right-6 lg:bottom-6 lg:left-auto lg:w-[400px] lg:border lg:border-line"
    >
      <button
        type="button"
        onClick={close}
        aria-label={COPY.close}
        className="absolute top-2 right-2 inline-flex h-12 w-12 cursor-pointer items-center justify-center text-ink-muted hover:text-ink"
      >
        <Icon name="close" size={24} />
      </button>
      <Seal size={48} alt="" />
      <p className="eyebrow mt-4">{COPY.label}</p>
      <h2 id="signup-popup-heading" ref={headingRef} tabIndex={-1} className="mt-2 pr-8 text-h3 font-semibold focus:outline-none">
        {COPY.heading}
      </h2>
      <p className="mt-3 text-small">{COPY.body}</p>
      <div className="mt-5">
        <SignupForm
          variant="compact"
          formLocation={trigger}
          leadSource="checklist"
          resourceSlug="clinician-to-ceo-startup-checklist"
          buttonLabel={COPY.button}
          successCopy={{ heading: COPY.success }}
        />
      </div>
      <button type="button" onClick={close} className={buttonClass({ variant: "text", className: "mt-2" })}>
        {COPY.noThanks}
      </button>
    </div>
  );
}
