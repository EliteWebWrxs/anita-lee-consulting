import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/** QA item 10 (analytics-plan 9.3): events go through track(); gtag is only touched by the loader and consent code. */
describe("gtag usage", () => {
  it("is limited to the analytics modules", () => {
    const files = execSync("grep -rlE 'gtag\\(|\\.gtag\\b' app components lib --include=*.ts --include=*.tsx || true", { encoding: "utf8" })
      .split("\n")
      .filter((f) => f && !/\.test\.tsx?$/.test(f));
    expect(files.sort()).toEqual(["components/analytics/consent-banner.tsx", "components/analytics/google-analytics.tsx", "lib/analytics/events.ts"]);
  });
});
