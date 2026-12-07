import { afterEach, describe, expect, it, vi } from "vitest";
import { isNoIndexPath } from "@/lib/seo/private-paths";
import Page from "./page";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));

describe("/dev/lesson-preview", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("returns 404 in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await expect(Page({ searchParams: Promise.resolve({}) })).rejects.toMatchObject({ digest: expect.stringContaining("404") });
  });

  it("renders in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    await expect(Page({ searchParams: Promise.resolve({}) })).resolves.toBeTruthy();
  });

  it("is noindex and outside the sitemap", () => {
    expect(isNoIndexPath("/dev/lesson-preview")).toBe(true);
  });
});
