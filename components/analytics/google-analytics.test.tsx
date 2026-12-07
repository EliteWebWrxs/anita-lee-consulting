import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "");
  vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "");
  vi.stubEnv("NEXT_PUBLIC_GA_DEBUG", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("GA loader", () => {
  it("renders nothing without a measurement id or outside production", async () => {
    vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST123");
    vi.stubEnv("VERCEL_ENV", "preview");
    const { GoogleAnalyticsHead } = await import("./google-analytics");
    expect(renderToStaticMarkup(<GoogleAnalyticsHead />)).toBe("");
  });

  it("sets Consent Mode default to denied before config, with manual page views", async () => {
    vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", "G-TEST123");
    vi.stubEnv("VERCEL_ENV", "production");
    const { GoogleAnalyticsHead } = await import("./google-analytics");
    const html = renderToStaticMarkup(<GoogleAnalyticsHead />);
    const consent = html.indexOf("'consent','default'");
    expect(consent).toBeGreaterThan(-1);
    expect(html).toContain("analytics_storage:'denied'");
    expect(html.indexOf("gtag('config'")).toBeGreaterThan(consent);
    expect(html).toContain("send_page_view:false");
    expect(html).toContain('"G-TEST123"');
  });

  it("renders nothing in production without a measurement id", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const { GoogleAnalyticsHead } = await import("./google-analytics");
    expect(renderToStaticMarkup(<GoogleAnalyticsHead />)).toBe("");
  });

  it("prefers the documented GA4 id over the legacy variable", async () => {
    vi.stubEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", " G-PRIMARY123 ");
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-LEGACY123");
    vi.stubEnv("VERCEL_ENV", "production");
    const { GoogleAnalyticsHead } = await import("./google-analytics");
    const html = renderToStaticMarkup(<GoogleAnalyticsHead />);
    expect(html).toContain('"G-PRIMARY123"');
    expect(html).not.toContain("G-LEGACY123");
  });

  it("keeps supporting the legacy variable", async () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-LEGACY123");
    vi.stubEnv("VERCEL_ENV", "production");
    const { GoogleAnalyticsHead } = await import("./google-analytics");
    expect(renderToStaticMarkup(<GoogleAnalyticsHead />)).toContain('"G-LEGACY123"');
  });
});
