import type { Metadata, Viewport } from "next";
import { CONSENT_HEAD_SCRIPT } from "@/components/analytics/consent";
import { GoogleAnalytics, GoogleAnalyticsHead } from "@/components/analytics/google-analytics";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
};

export const viewport: Viewport = {
  themeColor: "#173F47",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Copies the consent cookie to <html data-consent> before first paint (no banner flash). */}
        <script dangerouslySetInnerHTML={{ __html: CONSENT_HEAD_SCRIPT }} />
        <GoogleAnalyticsHead />
      </head>
      <body>
        {children}
        <GoogleAnalytics />
      </body>
    </html>
  );
}
