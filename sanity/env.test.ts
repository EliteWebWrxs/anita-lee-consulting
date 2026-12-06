import { describe, expect, it } from "vitest";
import { DEFAULT_API_VERSION, PLACEHOLDER_PROJECT_ID, readSanityEnv } from "./env";

describe("readSanityEnv", () => {
  it("falls back to placeholders when nothing is set", () => {
    expect(readSanityEnv({})).toEqual({
      projectId: PLACEHOLDER_PROJECT_ID,
      dataset: "production",
      coursesDataset: "courses",
      apiVersion: DEFAULT_API_VERSION,
      isConfigured: false,
    });
  });

  it("treats the .env.example placeholder as not configured", () => {
    expect(readSanityEnv({ projectId: "your-project-id" }).isConfigured).toBe(false);
  });

  it("accepts a real-looking project id", () => {
    const env = readSanityEnv({ projectId: "abc123xy", dataset: "staging" });
    expect(env.isConfigured).toBe(true);
    expect(env.projectId).toBe("abc123xy");
    expect(env.dataset).toBe("staging");
  });
});
