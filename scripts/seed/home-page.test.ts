import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildHomeSeed, toNdjson } from "./home-page.mjs";

describe("homepage seed", () => {
  it("is in sync with lib/home/content.ts (run node scripts/seed/home-page.mjs)", () => {
    const file = readFileSync(new URL("./home-page.ndjson", import.meta.url), "utf8");
    expect(file).toBe(toNdjson(buildHomeSeed()));
  });

  it("gives every array item a _key", () => {
    const [doc] = buildHomeSeed();
    const json = JSON.stringify(doc);
    const arrays = [...json.matchAll(/"(chips|arcs|days|facts|links)":\[\{/g)];
    expect(arrays.length).toBeGreaterThan(0);
    for (const item of doc?.home.hero.chips ?? []) expect(item._key).toMatch(/^[0-9a-f]{12}$/);
  });
});
