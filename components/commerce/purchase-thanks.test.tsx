import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// If the success page touched any of these, the test fails.
vi.mock("@/lib/supabase/admin", () => ({
  createSupabaseAdminClient: () => {
    throw new Error("success page must not use the service-role client");
  },
}));
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: () => {
    throw new Error("success page must not read the session or database");
  },
}));
vi.mock("@/lib/stripe/client", () => ({
  getStripe: () => {
    throw new Error("success page must not call Stripe");
  },
}));
vi.mock("@/lib/content/resources", () => ({
  getFreeResourceThanks: vi.fn(async () => {
    throw new Error("purchase slug must not look up a free resource");
  }),
}));

describe("checkout success page", () => {
  it("only says access is being set up; never grants, reads or polls", async () => {
    const { default: ThanksPage } = await import("@/app/(landing)/thanks/[slug]/page");
    const element = await ThanksPage({
      params: Promise.resolve({ slug: "purchase" }),
      searchParams: Promise.resolve({ session_id: "cs_test_forged" }),
    } as never);
    const html = renderToStaticMarkup(element);
    expect(html).toContain("Your access is being set up");
    expect(html).toContain("Within a few minutes you&#x27;ll get an email");
    expect(html).not.toContain("cs_test_forged");
  });

  it("has no code path to Stripe, Supabase RPCs or the admin client", () => {
    const source = readFileSync(new URL("./purchase-thanks.tsx", import.meta.url), "utf8");
    const imports = source.split("\n").filter((line) => line.startsWith("import"));
    expect(imports.join("\n")).not.toMatch(/stripe|supabase|fetch|actions/i);
    expect(source).not.toMatch(/\.rpc\(|fulfill_checkout|useEffect|setInterval/);
  });
});
