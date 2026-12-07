import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AUTH_ERRORS, AUTH_NOTICES } from "@/lib/auth/messages";
import { ACCOUNT_COPY, AUTH_COPY, CLAIM_COPY, COURSE_COPY, DASHBOARD_COPY, FORBIDDEN_COPY } from "./member-copy";

/** member-area.md, plus design-spec.md for strings it adds ("← Your courses", the claimed toast). */
const source = ["docs/content/members/member-area.md", "docs/design-spec.md"]
  .map((file) => readFileSync(join(process.cwd(), file), "utf8"))
  .join("\n")
  .replace(/\*\*/g, "");

/** Layout strings and composed fragments that aren't single sentences in the content file. */
const LAYOUT = new Set([
  "Anita Lee Consulting",
  "← Back to the site",
  "Privacy",
  "Member sign-in isn't set up yet.",
  "Continue",
  "6-digit code",
  ". Add this to your account?",
  "You're signed in as ",
  ". If you bought it with a different email, you can link it.",
  "If you bought it with a different email, you can link it.",
  "Letters and numbers",
  "Opening…",
  "All your courses",
  "See what else is available",
  "Your access email has a link that adds the purchase to the account you're signed in to. Open that email and tap",
  "Questions about your course or a payment? Email ",
  "info@anitaleeconsulting.com",
  "Email code",
  "Password",
  "Set a password",
  // Drafts, not in the content file: no-cookie fallback of the code page body, and the name save failure.
  "We sent a 6-digit code to your email. It expires in 1 hour.",
  "We couldn't save that. Please try again.",
]);

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe("member area copy is verbatim from docs/content/members/member-area.md", () => {
  const all = strings([AUTH_COPY, CLAIM_COPY, DASHBOARD_COPY, COURSE_COPY, ACCOUNT_COPY, FORBIDDEN_COPY]);
  it.each(all.filter((s) => !LAYOUT.has(s) && !s.includes("[NEEDED") && !/^At least \d+ characters/.test(s)))("%s", (text) => {
    expect(source).toContain(text.replace(/ It expires in 1 hour\.$/, ""));
  });

  it("auth messages come from the content (or are kept server-side codes)", () => {
    const own = new Set(["We couldn't send the email. Please wait a minute and try again.", "Start again by entering your email address.", "We couldn't update your password. Please try again.", "Member sign-in isn't set up yet.", "Enter an email address like name@example.com.",
      // Content has "This reset link has expired…"; the same code also covers expired sign-in links.
      "This link has expired. Ask for a new one.",
      "You're signed out."]);
    for (const text of [...Object.values(AUTH_ERRORS), ...Object.values(AUTH_NOTICES)]) {
      if (own.has(text) || text.startsWith("That password is too short.")) continue;
      expect(source).toContain(text);
    }
  });
});
