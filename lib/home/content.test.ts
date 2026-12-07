import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseNeeded } from "@/lib/content/needed";
import { HOME_FALLBACK, resolveHomeContent, withoutArrow } from "./content";

const homeMd = readFileSync(new URL("../../docs/content/pages/home.md", import.meta.url), "utf8");

/** Every leaf string in the fallback. */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

describe("homepage fallback content", () => {
  it("uses the final copy from docs/content/pages/home.md verbatim", () => {
    const copy = strings(HOME_FALLBACK).filter((s) => !s.startsWith("/") && !/^[a-z]+$/.test(s));
    const missing = copy
      .flatMap((s) => parseNeeded(s))
      .map((part) => (part.kind === "text" ? part.text : `[NEEDED: ${part.note}]`))
      .map((s) => withoutArrow(s))
      .filter((s) => !homeMd.includes(s));
    // Labels and the H1 split are the only strings not found as one run in home.md.
    expect(missing).toEqual(["You know how to care for patients.", "Now build the business.", "Choose where you are to see a suggested next step"].filter((s) => !homeMd.includes(s)));
  });

  it("keeps every gap as a [NEEDED] marker (nothing invented)", () => {
    const needed = strings(HOME_FALLBACK).flatMap((s) => parseNeeded(s)).filter((p) => p.kind === "needed");
    // 3 arc meanings + 5 day lines + dates + format + credentials
    expect(needed).toHaveLength(11);
    expect(HOME_FALLBACK.challenge.facts.map((f) => f.value)).toContain("$97");
    expect(HOME_FALLBACK.challenge.facts.map((f) => f.value)).toContain("$197, includes live Q&A");
  });

  it("has the hero H1 and the four stage chips", () => {
    expect(`${HOME_FALLBACK.hero.headingLead} ${HOME_FALLBACK.hero.headingTurn}`).toBe(
      "You know how to care for patients. Now build the business.",
    );
    expect(HOME_FALLBACK.hero.chips.map((c) => c.label)).toEqual(["Exploring", "Planning", "Launching", "Scaling"]);
  });

  it("does not repeat the pull line in the about section", () => {
    expect(strings(HOME_FALLBACK).filter((s) => s === "This isn't motivation. This is alignment.")).toHaveLength(1);
  });

  it("merges Sanity sections over the fallback, ignoring empty values", () => {
    expect(resolveHomeContent(null)).toBe(HOME_FALLBACK);
    const merged = resolveHomeContent({ signup: { heading: "From Studio", body: "", buttonLabel: null as unknown as string } });
    expect(merged.signup.heading).toBe("From Studio");
    expect(merged.signup.body).toBe(HOME_FALLBACK.signup.body);
    expect(merged.signup.buttonLabel).toBe(HOME_FALLBACK.signup.buttonLabel);
    expect(merged.hero).toBe(HOME_FALLBACK.hero);
  });
});
