import Script from "next/script";
import { Suspense } from "react";
import { GA_DEBUG, GA_MEASUREMENT_ID } from "@/lib/analytics/events";
import { AnalyticsPageView } from "./page-view";

/** GA loads only on production deploys, or anywhere with NEXT_PUBLIC_GA_DEBUG=on (analytics-plan 9.1). */
function gaEnabled(): boolean {
  return Boolean(GA_MEASUREMENT_ID) && (process.env.VERCEL_ENV === "production" || GA_DEBUG);
}

/**
 * Consent Mode default (everything denied) and the gtag stub, inline in
 * <head> right after the consent-cookie script, so they run before gtag.js.
 * A stored "granted" choice is applied as an update straight away.
 */
export function GoogleAnalyticsHead() {
  if (!gaEnabled()) return null;
  const id = JSON.stringify(GA_MEASUREMENT_ID);
  const snippet = [
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;",
    "gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});",
    "if(document.documentElement.dataset.consent==='granted')gtag('consent','update',{analytics_storage:'granted'});",
    `gtag('js',new Date());gtag('config',${id},{send_page_view:false});`,
  ].join("");
  return <script id="ga-consent-default" dangerouslySetInnerHTML={{ __html: snippet }} />;
}

/** gtag.js after hydration, and the manual page_view tracker. One GA tag only. */
export function GoogleAnalytics() {
  if (!gaEnabled() || !GA_MEASUREMENT_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`} strategy="afterInteractive" />
      <Suspense fallback={null}>
        <AnalyticsPageView />
      </Suspense>
    </>
  );
}
