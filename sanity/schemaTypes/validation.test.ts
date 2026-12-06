import { describe, expect, it } from "vitest";
import {
  validateAltText,
  validateMailchimpTag,
  validateRedirectFrom,
  validateRedirectTo,
} from "./validation";

describe("validateAltText", () => {
  it("passes when no image is set", () => {
    expect(validateAltText(undefined, false)).toBe(true);
  });

  it("requires alt text when an image is set", () => {
    expect(validateAltText(undefined, true)).toMatch(/required/);
    expect(validateAltText("   ", true)).toMatch(/required/);
  });

  it("allows images explicitly marked decorative", () => {
    expect(validateAltText(undefined, true, true)).toBe(true);
  });

  it("rejects file names and placeholder words", () => {
    expect(validateAltText("IMG_2041.jpg", true)).not.toBe(true);
    expect(validateAltText("photo", true)).not.toBe(true);
  });

  it("accepts a real description", () => {
    expect(validateAltText("Anita speaking to a room of nurse practitioners", true)).toBe(true);
  });
});

describe("validateMailchimpTag", () => {
  it("allows empty and trimmed tags", () => {
    expect(validateMailchimpTag(undefined)).toBe(true);
    expect(validateMailchimpTag("lead-startup-checklist")).toBe(true);
  });

  it("rejects padded or overlong tags", () => {
    expect(validateMailchimpTag(" padded ")).not.toBe(true);
    expect(validateMailchimpTag("x".repeat(101))).not.toBe(true);
  });
});

describe("redirect validation", () => {
  it("requires relative source paths", () => {
    expect(validateRedirectFrom("/home")).toBe(true);
    expect(validateRedirectFrom("home")).not.toBe(true);
    expect(validateRedirectFrom("/studio/x")).not.toBe(true);
  });

  it("accepts relative or absolute destinations and blocks loops", () => {
    expect(validateRedirectTo("/", "/home")).toBe(true);
    expect(validateRedirectTo("https://example.com/x", "/old")).toBe(true);
    expect(validateRedirectTo("/home", "/home")).not.toBe(true);
    expect(validateRedirectTo("ftp://x", "/old")).not.toBe(true);
  });
});
