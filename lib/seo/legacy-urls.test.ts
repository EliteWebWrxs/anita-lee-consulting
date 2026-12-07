import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { ProxyMatcher } from "next/dist/build/analysis/get-page-static-info";
import { getMiddlewareRouteMatcher } from "next/dist/shared/lib/router/utils/middleware-route-matcher";
import type { NextConfig } from "next";
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy, config as proxyConfig } from "@/proxy";
import nextConfig from "@/next.config";
import { GONE_PATHS, LEGACY_REDIRECTS, normalizeLegacyPath, resolveLegacyUrl } from "./legacy-urls";

type Row = { from: string; to: string; status: number };

/** docs/redirects.csv. Quoted fields may contain commas. */
function readCsv(): Row[] {
  const text = readFileSync(new URL("../../docs/redirects.csv", import.meta.url), "utf8");
  return text
    .trim()
    .split("\n")
    .slice(1)
    .map((line): Row => {
      const fields = line.match(/("([^"]|"")*"|[^,]*)(,|$)/g)!.map((f) => f.replace(/,$/, ""));
      return { from: fields[0] ?? "", to: fields[1] ?? "", status: Number(fields[2]) };
    });
}

const rows = readCsv();

/** The CSV writes path trees as `/prefix/*`; test a concrete URL inside them. */
function concrete(from: string): string {
  return from.endsWith("/*") ? from.replace(/\*$/, "2024/05/photo.jpg") : from;
}

function split(url: string): { pathname: string; search: string } {
  const parsed = new URL(url, "https://example.com");
  return { pathname: parsed.pathname, search: parsed.search };
}

/** Variants of one CSV URL: as written, without and with a trailing slash. */
function variants(from: string): string[] {
  const { pathname, search } = split(concrete(from));
  if (pathname === "/") return [`/${search}`];
  const bare = pathname.replace(/\/+$/, "");
  return [...new Set([`${pathname}${search}`, `${bare}${search}`, `${bare}/${search}`])];
}

// Next's build-time matcher compiler. A runtime export that its .d.ts leaves out.
const { getMiddlewareMatchers } = createRequire(import.meta.url)("next/dist/build/analysis/get-page-static-info") as {
  getMiddlewareMatchers: (matcher: typeof proxyConfig.matcher, nextConfig: NextConfig) => ProxyMatcher[];
};

/** The proxy matcher compiled exactly as Next compiles it at build time. */
const proxyMatches = getMiddlewareRouteMatcher(getMiddlewareMatchers(proxyConfig.matcher, nextConfig));

function proxyRuns(url: string): boolean {
  const { pathname, search } = split(url);
  const query = Object.fromEntries(new URLSearchParams(search));
  return proxyMatches(pathname, { headers: {}, cookies: {} } as never, query);
}

describe("docs/redirects.csv", () => {
  it("has rows to check", () => {
    expect(rows.length).toBeGreaterThan(100);
    for (const row of rows) expect([301, 410]).toContain(row.status);
  });

  it.each(rows.flatMap((row) => variants(row.from).map((url) => [url, row] as const)))(
    "%s resolves as listed",
    (url, row) => {
      const { pathname, search } = split(url);
      const result = resolveLegacyUrl(pathname, search);
      const isLiveSlashOnly = row.status === 301 && normalizeLegacyPath(pathname) === row.to;

      if (isLiveSlashOnly) {
        // `/about/` → `/about`: not a legacy entry; proxy's trailing-slash 301 handles it.
        expect(result).toBeNull();
        if (pathname.endsWith("/")) expect(proxyRuns(url)).toBe(true);
        return;
      }

      expect(result).toEqual(row.status === 410 ? { status: 410 } : { status: 301, location: row.to });
      expect(proxyRuns(url)).toBe(true);
    },
  );
});

describe("no redirect chains", () => {
  it("never redirects to another legacy URL", () => {
    for (const location of Object.values(LEGACY_REDIRECTS)) {
      expect(resolveLegacyUrl(location)).toBeNull();
      expect(location === "/" || !location.endsWith("/")).toBe(true);
    }
  });

  it("turns Next's own trailing-slash 308 off so proxy answers first", () => {
    expect(nextConfig.skipTrailingSlashRedirect).toBe(true);
    expect(nextConfig.trailingSlash).toBeFalsy();
  });

  it("covers every table entry in the proxy matcher", () => {
    for (const path of [...Object.keys(LEGACY_REDIRECTS), ...GONE_PATHS]) {
      expect(proxyRuns(path), path).toBe(true);
      expect(proxyRuns(`${path}/`), `${path}/`).toBe(true);
    }
  });

  it("leaves live pages and normal home visits alone", () => {
    for (const path of ["/", "/about", "/blog", "/resources/medspa-profit-calculator", "/?utm_source=x", "/products"]) {
      const { pathname, search } = split(path);
      expect(resolveLegacyUrl(pathname, search), path).toBeNull();
    }
    expect(proxyRuns("/about")).toBe(false);
    expect(proxyRuns("/")).toBe(false);
    expect(proxyRuns("/?utm_source=x")).toBe(false);
  });
});

describe("proxy responses", () => {
  const run = (url: string, method = "GET") =>
    proxy(new NextRequest(new URL(url, "https://example.com"), { method, nextConfig: { trailingSlash: false } }));

  it.each([
    ["/about/", 301, "https://example.com/about"],
    ["/about/?utm_source=x", 301, "https://example.com/about?utm_source=x"],
    ["/privacy-2/", 301, "https://example.com/privacy"],
    ["/privacy-2/?utm_source=x", 301, "https://example.com/privacy?utm_source=x"],
    ["/?post_type=popup&p=181", 301, "https://example.com/book"],
    ["/home/", 301, "https://example.com/"],
  ])("%s → %i %s (one hop)", async (url, status, location) => {
    const res = await run(url);
    expect(res.status).toBe(status);
    expect(res.headers.get("location")).toBe(location);
    const next = new URL(location);
    expect(resolveLegacyUrl(next.pathname, next.search)).toBeNull();
    expect(next.pathname === "/" || !next.pathname.endsWith("/")).toBe(true);
  });

  it("returns a noindex 410 page for retired URLs", async () => {
    const res = await run("/cart/");
    expect(res.status).toBe(410);
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    expect(await res.text()).toContain("This page has been retired.");
  });

  it("keeps the method for non-GET trailing-slash requests", async () => {
    expect((await run("/api/stripe/webhook/", "POST")).status).toBe(308);
  });
});
