"use client";

import { useEffect, useState } from "react";
import { SignupForm } from "./signup-form";

const DISMISS_KEY = "alc-signup-popup-dismissed";

/**
 * Timed signup popup (unstyled dialog). Off unless NEXT_PUBLIC_SIGNUP_POPUP=on.
 * Shows once per browser session after `delayMs`. Remembers dismissal in
 * sessionStorage only (functional, no tracking).
 */
export function SignupPopup({ delayMs = 30_000 }: { delayMs?: number }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SIGNUP_POPUP !== "on") return;
    if (sessionStorage.getItem(DISMISS_KEY)) return;
    const timer = window.setTimeout(() => setOpen(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  if (!open) return null;
  const close = () => {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setOpen(false);
  };

  return (
    <div role="dialog" aria-modal="false" aria-labelledby="signup-popup-heading">
      <h2 id="signup-popup-heading">[NEEDED: popup heading]</h2>
      <SignupForm formLocation="popup_timed" leadSource="newsletter" askInterest />
      <button type="button" onClick={close}>
        No thanks
      </button>
    </div>
  );
}
