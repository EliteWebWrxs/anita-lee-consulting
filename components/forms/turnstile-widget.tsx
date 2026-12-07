"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render(container: HTMLElement, options: { sitekey: string; "response-field-name"?: string }): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const RAW_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
const SITE_KEY = RAW_SITE_KEY && !/replace|your-/i.test(RAW_SITE_KEY) ? RAW_SITE_KEY : undefined;

/**
 * Cloudflare Turnstile, explicitly rendered so it can be reset after each
 * submit (tokens are single use). Adds the hidden `cf-turnstile-response`
 * field to the surrounding form. Unstyled. If the site key is missing the
 * server rejects the form ("not connected yet"), so forms fail closed.
 */
export function TurnstileWidget({ resetKey }: { resetKey: unknown }) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [ready, setReady] = useState(() => typeof window !== "undefined" && Boolean(window.turnstile));

  useEffect(() => {
    if (!ready || !SITE_KEY || !container.current || !window.turnstile) return;
    const id = window.turnstile.render(container.current, { sitekey: SITE_KEY });
    widgetId.current = id;
    return () => {
      window.turnstile?.remove(id);
      widgetId.current = null;
    };
  }, [ready]);

  useEffect(() => {
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetKey]);

  if (!SITE_KEY) return <p>[NEEDED: NEXT_PUBLIC_TURNSTILE_SITE_KEY] Spam protection isn’t connected yet.</p>;
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div ref={container} />
    </>
  );
}
