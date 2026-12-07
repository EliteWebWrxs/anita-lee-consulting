import { describe, expect, it } from "vitest";
import { richTextProjection } from "@/lib/content/fragments";
import * as courseQueries from "@/lib/courses/queries";
import { isNoIndexPath, ROBOTS_DISALLOW } from "./private-paths";
import { buildRobots, buildSitemap } from "./sitemap";

const SITE = "https://anitaleeconsulting.com";
const doc = (slug: string, noIndex = false) => ({ slug, _updatedAt: "2026-12-01T10:00:00Z", noIndex });

const PRIVATE = ["/members", "/account", "/admin", "/sign-in", "/reset-password", "/auth", "/claim", "/thanks", "/studio", "/api"];

describe("buildSitemap", () => {
  const entries = buildSitemap({
    siteUrl: SITE,
    home: doc(""),
    pages: [doc("about"), doc("terms", true), doc("privacy-2")],
    posts: [doc("pricing-your-services"), doc("hidden-post", true)],
    resources: [doc("clinician-to-ceo-startup-checklist")],
    courses: [doc("practice-launch")],
  });
  const paths = entries.map((entry) => new URL(entry.url).pathname);

  it("lists the public routes and published content", () => {
    expect(paths).toEqual(
      expect.arrayContaining([
        "/",
        "/about",
        "/courses",
        "/courses/practice-launch",
        "/blog/pricing-your-services",
        "/resources/clinician-to-ceo-startup-checklist",
        "/resources/medspa-profit-calculator",
      ]),
    );
  });

  it("never lists member, auth, admin, thanks, studio or api paths", () => {
    for (const path of paths) {
      expect(PRIVATE.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)), path).toBe(false);
    }
  });

  it("drops noindex documents and CMS pages without a route", () => {
    expect(paths).not.toContain("/terms");
    expect(paths).not.toContain("/blog/hidden-post");
    expect(paths).not.toContain("/privacy-2");
  });

  it("uses real lastmod from Sanity and absolute URLs", () => {
    const about = entries.find((entry) => entry.url === `${SITE}/about`);
    expect(about?.lastModified).toBe("2026-12-01T10:00:00Z");
    expect(entries.every((entry) => entry.url.startsWith(SITE))).toBe(true);
  });
});

describe("robots", () => {
  const robots = buildRobots(SITE);
  const rules = Array.isArray(robots.rules) ? robots.rules[0] : robots.rules;

  it("disallows member, admin, auth, studio and api paths and points at the sitemap", () => {
    expect(rules?.disallow).toEqual(expect.arrayContaining(["/api/", "/studio", "/members", "/account", "/admin", "/auth/"]));
    expect(robots.sitemap).toBe(`${SITE}/sitemap.xml`);
  });

  it("does not disallow noindex pages that crawlers must fetch to see noindex", () => {
    for (const path of ["/sign-in", "/thanks/", "/reset-password", "/claim/"]) {
      expect(ROBOTS_DISALLOW.some((rule) => path.startsWith(rule))).toBe(false);
    }
  });

  it("marks member, auth, admin and thanks paths noindex", () => {
    for (const path of ["/members", "/members/courses/x/y", "/admin", "/sign-in/code", "/thanks/x", "/api/members/downloads/a/b"]) {
      expect(isNoIndexPath(path)).toBe(true);
    }
    expect(isNoIndexPath("/membership-guide")).toBe(false);
    expect(isNoIndexPath("/courses/practice-launch")).toBe(false);
  });
});

describe("public course queries", () => {
  it("never project paid lesson fields", () => {
    const publicQueries = Object.entries(courseQueries).filter(([name]) => name.startsWith("PUBLIC_"));
    expect(publicQueries.length).toBeGreaterThan(4);
    for (const [name, raw] of publicQueries) {
      // The public sales body is Portable Text; its block spread is the only allowed `...`.
      const query = String(raw).replace(richTextProjection("salesBody"), "SALES_BODY");
      for (const field of ["body", "video", "downloads", "file.asset", "stripePriceId", "..."]) {
        expect(query.includes(field), `${name} contains ${field}`).toBe(false);
      }
    }
  });
});
