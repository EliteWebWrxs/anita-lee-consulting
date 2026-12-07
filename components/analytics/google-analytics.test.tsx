import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("GA loader", () => {
  it("renders nothing without a measurement id or outside production", async () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST123");
    vi.stubEnv("VERCEL_ENV", "preview");
    const { GoogleAnalyticsHead } = await import("./google-analytics");
    expect(renderToStaticMarkup(<GoogleAnalyticsHead />)).toBe("");
  });

  it("sets Consent Mode default to denied before config, with manual page views", async () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST123");
    vi.stubEnv("VERCEL_ENV", "production");
    const { GoogleAnalyticsHead } = await import("./google-analytics");
    const html = renderToStaticMarkup(<GoogleAnalyticsHead />);
    const consent = html.indexOf("'consent','default'");
    expect(consent).toBeGreaterThan(-1);
    expect(html).toContain("analytics_storage:'denied'");
    expect(html.indexOf("gtag('config'")).toBeGreaterThan(consent);
    expect(html).toContain("send_page_view:false");
  });
});
