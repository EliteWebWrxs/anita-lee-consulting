import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("single Sanity dataset", () => {
  it("reads website and paid content from production with the same server token", async () => {
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "testproject");
    vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "production");
    vi.stubEnv("SANITY_API_READ_TOKEN", "test-viewer-token");
    vi.stubEnv("NEXT_PUBLIC_SANITY_COURSES_DATASET", "old-dataset");
    vi.stubEnv("SANITY_COURSES_READ_TOKEN", "old-token");
    const { client } = await import("./client");
    const { coursesClient } = await import("./courses-client");
    for (const configured of [client.config(), coursesClient.config()]) {
      expect(configured.dataset).toBe("production");
      expect(configured.token).toBe("test-viewer-token");
      expect(configured.perspective).toBe("published");
      expect(configured.stega.studioUrl).toBe("/studio");
    }
    expect(coursesClient.config().useCdn).toBe(false);
  });

  it("doesn't configure a placeholder token", async () => {
    vi.stubEnv("SANITY_API_READ_TOKEN", "replace-with-viewer-token");
    const { client } = await import("./client");
    expect(client.config().token).toBeUndefined();
  });

  it("registers website and course schemas once in the same schema", async () => {
    const { schemaTypes } = await import("../schemaTypes");
    const names = schemaTypes.map((type) => type.name);
    expect(new Set(names).size).toBe(names.length);
    for (const name of ["siteSettings", "page", "post", "freeResource", "course", "module", "lesson"]) {
      expect(names).toContain(name);
    }
  });
});
