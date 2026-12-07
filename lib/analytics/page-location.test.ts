import { describe, expect, it } from "vitest";
import { pageLocation, shouldTrackPath } from "./page-location";

describe("pageLocation", () => {
  const o = "https://example.com";
  it("keeps only utm_* parameters", () => {
    expect(pageLocation(o, "/about", "?utm_source=ig&email=a%40b.com&ref=x")).toBe(`${o}/about?utm_source=ig`);
    expect(pageLocation(o, "/about", "")).toBe(`${o}/about`);
  });
  it("drops every parameter on auth, claim and purchase routes and masks claim tokens", () => {
    expect(pageLocation(o, "/sign-in/code", "?next=%2Fmembers&utm_source=x")).toBe(`${o}/sign-in/code`);
    expect(pageLocation(o, "/thanks/purchase", "?session_id=cs_test")).toBe(`${o}/thanks/purchase`);
    expect(pageLocation(o, "/claim/abc123", "?error=claim")).toBe(`${o}/claim/[token]`);
  });
  it("skips studio, dev and api paths", () => {
    expect(shouldTrackPath("/studio/desk")).toBe(false);
    expect(shouldTrackPath("/dev/lesson-preview")).toBe(false);
    expect(shouldTrackPath("/blog/a")).toBe(true);
  });
});
