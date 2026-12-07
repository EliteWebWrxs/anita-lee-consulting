import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * The real route modules with NO keys configured: every integration
 * endpoint must fail closed with 503 and never reach a provider.
 */
const KEYS = ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "SUPABASE_SECRET_KEY", "CALCOM_WEBHOOK_SECRET", "CRON_SECRET"];

afterEach(() => vi.unstubAllEnvs());

describe("integration routes without keys", () => {
  it.each([
    ["stripe webhook", "@/app/api/stripe/webhook/route", "POST"],
    ["cal.com webhook", "@/app/api/webhooks/calcom/route", "POST"],
    ["outbox cron", "@/app/api/cron/outbox/route", "GET"],
  ] as const)("%s returns 503", async (_name, path, method) => {
    for (const key of KEYS) vi.stubEnv(key, "");
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const route = (await import(path)) as Record<string, (r: Request) => Promise<Response>>;
    const response = await route[method]!(new Request("http://localhost/x", { method, body: method === "POST" ? "{}" : undefined, headers: { "stripe-signature": "t=1,v1=x" } }));
    expect(response.status).toBe(503);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("outbox cron rejects a wrong secret with 401", async () => {
    vi.stubEnv("CRON_SECRET", "a".repeat(40));
    const { GET } = await import("@/app/api/cron/outbox/route");
    const response = await GET(new Request("http://localhost/api/cron/outbox", { headers: { authorization: `Bearer ${"b".repeat(40)}` } }));
    expect(response.status).toBe(401);
  });
});
