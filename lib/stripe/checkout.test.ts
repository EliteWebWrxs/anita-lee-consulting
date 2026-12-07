import { describe, expect, it, vi } from "vitest";
import { challengeGrants, courseGrant, parseDigitalProducts, parseOfferRef, staticPriceGrants } from "./catalog";
import { buildCheckoutParams, createCheckoutSession, OfferUnavailableError, type CheckoutInput } from "./checkout";
import type { ResolvedOffer } from "./prices";

const courseOffer: ResolvedOffer = {
  ref: { kind: "course", slug: "practice-launch" },
  priceId: "price_Course1",
  grants: [courseGrant({ _id: "course-practice-launch", slug: "practice-launch", title: "Practice Launch" })],
  name: "Practice Launch",
  cancelPath: "/courses/practice-launch",
};

const input = (overrides: Partial<CheckoutInput> = {}): CheckoutInput => ({
  offer: courseOffer,
  buyer: null,
  ga: { clientId: "123.456", sessionId: "1700000000" },
  siteUrl: "http://localhost:3000",
  attemptId: "6f1c1a8e-2b7d-4c55-9c1e-1b2a3c4d5e6f",
  allowPromotionCodes: false,
  ...overrides,
});

describe("offer references from the form", () => {
  it("accepts only known shapes", () => {
    expect(parseOfferRef("course:practice-launch")).toEqual({ kind: "course", slug: "practice-launch" });
    expect(parseOfferRef("challenge:vip")).toEqual({ kind: "challenge", tier: "vip" });
    expect(parseOfferRef("product:hiring-kit")).toEqual({ kind: "product", key: "hiring-kit" });
    for (const bad of ["course:", "challenge:platinum", "price_123", "course:a:b", "course:../x", 42, null]) {
      expect(parseOfferRef(bad)).toBeNull();
    }
  });

  it("maps env prices to grants without any amounts in code", () => {
    const env = {
      STRIPE_PRICE_CHALLENGE_GA: "price_Ga1",
      STRIPE_PRICE_CHALLENGE_VIP: "price_Vip1",
      STRIPE_DIGITAL_PRODUCTS: "hiring-kit=price_Kit1, bad key=price_x,templates=notaprice",
    } as unknown as NodeJS.ProcessEnv;
    const map = staticPriceGrants(env);
    expect(map.get("price_Ga1")).toEqual(challengeGrants("ga"));
    expect(map.get("price_Vip1")?.map((g) => g.key)).toEqual(["challenge-clinician-to-ceo", "challenge-clinician-to-ceo-vip"]);
    expect(map.get("price_Kit1")?.[0]?.key).toBe("product-hiring-kit");
    expect(map.size).toBe(3);
    expect(parseDigitalProducts(undefined)).toEqual([]);
  });
});

describe("Checkout Session parameters", () => {
  it("signed-in buyer: client_reference_id = Supabase user id, email, metadata with course key and GA ids", () => {
    const params = buildCheckoutParams(
      input({ buyer: { userId: "user-uuid", email: "member@example.com", stripeCustomerId: null } }),
      "payment",
    );
    expect(params.client_reference_id).toBe("user-uuid");
    expect(params.customer_email).toBe("member@example.com");
    expect(params.customer_creation).toBe("always");
    expect(params.line_items).toEqual([{ price: "price_Course1", quantity: 1 }]);
    expect(params.metadata).toMatchObject({
      source: "alc-site",
      offer: "course:practice-launch",
      course_key: "course-practice-launch",
      ga_client_id: "123.456",
      ga_session_id: "1700000000",
    });
    expect(params.payment_intent_data?.metadata).toEqual(params.metadata);
    expect(params.success_url).toBe("http://localhost:3000/thanks/purchase");
    expect(params.success_url).not.toContain("CHECKOUT_SESSION_ID");
    expect(params.cancel_url).toBe("http://localhost:3000/courses/practice-launch");
    expect(JSON.stringify(params)).not.toMatch(/unit_amount|"amount"/);
  });

  it("existing Stripe customer is reused; signed-out buyer has no client_reference_id", () => {
    const reuse = buildCheckoutParams(input({ buyer: { userId: "u", email: "a@b.co", stripeCustomerId: "cus_X" } }), "payment");
    expect(reuse.customer).toBe("cus_X");
    expect(reuse.customer_email).toBeUndefined();
    expect(reuse.customer_creation).toBeUndefined();

    const guest = buildCheckoutParams(input(), "payment");
    expect(guest.client_reference_id).toBeUndefined();
    expect(guest.customer_email).toBeUndefined();
  });

  it("recurring prices use subscription mode with metadata on the subscription", () => {
    const params = buildCheckoutParams(input(), "subscription");
    expect(params.mode).toBe("subscription");
    expect(params.subscription_data?.metadata?.course_key).toBe("course-practice-launch");
    expect(params.invoice_creation).toBeUndefined();
  });

  it("creates the session with an idempotency key per attempt and returns Stripe's URL", async () => {
    const stripe = {
      prices: { retrieve: vi.fn(async () => ({ id: "price_Course1", active: true, type: "one_time" as const })) },
      checkout: { sessions: { create: vi.fn(async () => ({ id: "cs_test_1", url: "https://checkout.stripe.com/c/pay/cs_test_1" })) } },
    };
    await expect(createCheckoutSession(input(), stripe)).resolves.toBe("https://checkout.stripe.com/c/pay/cs_test_1");
    expect(stripe.checkout.sessions.create).toHaveBeenCalledWith(expect.objectContaining({ mode: "payment" }), {
      idempotencyKey: "checkout:6f1c1a8e-2b7d-4c55-9c1e-1b2a3c4d5e6f:course:practice-launch",
    });
  });

  it("refuses an inactive price", async () => {
    const stripe = {
      prices: { retrieve: vi.fn(async () => ({ id: "price_Course1", active: false, type: "one_time" as const })) },
      checkout: { sessions: { create: vi.fn() } },
    };
    await expect(createCheckoutSession(input(), stripe)).rejects.toBeInstanceOf(OfferUnavailableError);
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
  });
});
