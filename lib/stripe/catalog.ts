/**
 * What can be bought, and what each Stripe price unlocks.
 *
 * Amounts are NEVER in code: Stripe owns them. Code only maps a price id to
 * the access it grants:
 *  - Challenge: price ids from env (STRIPE_PRICE_CHALLENGE_GA / _VIP).
 *    GA $97 / VIP $197 per the brief are set on the Stripe prices, not here.
 *  - Courses: `stripePriceId` on the course document in the PRIVATE Sanity
 *    dataset, read server-side (lib/stripe/prices.ts).
 *  - Digital products: STRIPE_DIGITAL_PRODUCTS = "key=price_x,key2=price_y".
 *
 * Entitlement keys share the `course_key` column in Supabase. Challenge and
 * product keys are fixed strings (not Sanity ids) so access can gate replays
 * or downloads later.
 */
export type OfferKind = "challenge" | "course" | "product";

export type Grant = {
  /** entitlements.course_key */
  key: string;
  kind: OfferKind;
  slug: string;
  name: string;
  /** Mailchimp tag applied to buyers (only after consent rules, see lib/mailchimp). */
  buyerTag: string;
};

export const CHALLENGE = {
  slug: "clinician-to-ceo",
  name: "Clinician to CEO challenge",
  keys: { ga: "challenge-clinician-to-ceo", vip: "challenge-clinician-to-ceo-vip" },
  tags: { ga: "cust_challenge", vip: "cust_challenge_vip" },
} as const;

export type ChallengeTier = keyof typeof CHALLENGE.keys;

const PRICE_ID_PATTERN = /^price_[A-Za-z0-9]+$/;
const PRODUCT_KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isPriceId(value: unknown): value is string {
  return typeof value === "string" && PRICE_ID_PATTERN.test(value) && !/replace/i.test(value);
}

export function isProductKey(value: unknown): value is string {
  return typeof value === "string" && value.length <= 60 && PRODUCT_KEY_PATTERN.test(value);
}

function envPrice(env: NodeJS.ProcessEnv, name: string): string | null {
  const value = env[name]?.trim();
  return isPriceId(value) && !/replace/i.test(value) ? value : null;
}

export function challengePriceId(tier: ChallengeTier, env: NodeJS.ProcessEnv = process.env): string | null {
  return envPrice(env, tier === "ga" ? "STRIPE_PRICE_CHALLENGE_GA" : "STRIPE_PRICE_CHALLENGE_VIP");
}

/** STRIPE_DIGITAL_PRODUCTS="startup-templates=price_123,hiring-kit=price_456". Invalid pairs are dropped. */
export function parseDigitalProducts(raw: string | undefined): { key: string; priceId: string }[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((pair) => pair.split("=").map((part) => part.trim()))
    .filter((parts): parts is [string, string] => parts.length === 2 && isProductKey(parts[0]) && isPriceId(parts[1]))
    .map(([key, priceId]) => ({ key, priceId }));
}

export function productName(key: string): string {
  return key.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

export function challengeGrants(tier: ChallengeTier): Grant[] {
  const base: Grant = {
    key: CHALLENGE.keys.ga,
    kind: "challenge",
    slug: CHALLENGE.slug,
    name: CHALLENGE.name,
    buyerTag: CHALLENGE.tags.ga,
  };
  if (tier === "ga") return [base];
  return [base, { ...base, key: CHALLENGE.keys.vip, name: `${CHALLENGE.name} (VIP)`, buyerTag: CHALLENGE.tags.vip }];
}

export function productGrant(key: string): Grant {
  return { key: `product-${key}`, kind: "product", slug: key, name: productName(key), buyerTag: `cust_product_${key.replace(/-/g, "_")}` };
}

export function courseGrant(course: { _id: string; slug: string | null; title: string | null; mailchimpTag?: string | null }): Grant {
  const slug = course.slug ?? course._id;
  return {
    key: course._id,
    kind: "course",
    slug,
    name: course.title ?? "Course",
    buyerTag: course.mailchimpTag?.trim() || `cust_course_${slug.replace(/-/g, "_")}`,
  };
}

/** Price id -> grants for everything configured in env (challenge + digital products). */
export function staticPriceGrants(env: NodeJS.ProcessEnv = process.env): Map<string, Grant[]> {
  const map = new Map<string, Grant[]>();
  const ga = challengePriceId("ga", env);
  const vip = challengePriceId("vip", env);
  if (ga) map.set(ga, challengeGrants("ga"));
  if (vip) map.set(vip, challengeGrants("vip"));
  for (const product of parseDigitalProducts(env.STRIPE_DIGITAL_PRODUCTS)) map.set(product.priceId, [productGrant(product.key)]);
  return map;
}

/** Name for an entitlement key that is not a Sanity course (emails, GA4 items). */
export function staticGrantForKey(key: string, env: NodeJS.ProcessEnv = process.env): Grant | null {
  for (const grants of staticPriceGrants(env).values()) {
    const match = grants.find((g) => g.key === key);
    if (match) return match;
  }
  if (key === CHALLENGE.keys.ga) return challengeGrants("ga")[0] ?? null;
  if (key === CHALLENGE.keys.vip) return challengeGrants("vip")[1] ?? null;
  return null;
}

/** What the buy form posts. Parsed strictly; everything else is resolved on the server. */
export type OfferRef =
  | { kind: "challenge"; tier: ChallengeTier }
  | { kind: "course"; slug: string }
  | { kind: "product"; key: string };

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseOfferRef(value: unknown): OfferRef | null {
  if (typeof value !== "string" || value.length > 120) return null;
  const [kind, id, extra] = value.split(":");
  if (extra !== undefined || !id) return null;
  if (kind === "challenge" && (id === "ga" || id === "vip")) return { kind, tier: id };
  if (kind === "course" && SLUG_PATTERN.test(id) && id.length <= 96) return { kind, slug: id };
  if (kind === "product" && isProductKey(id)) return { kind, key: id };
  return null;
}

export function offerRefValue(ref: OfferRef): string {
  switch (ref.kind) {
    case "challenge":
      return `challenge:${ref.tier}`;
    case "course":
      return `course:${ref.slug}`;
    case "product":
      return `product:${ref.key}`;
  }
}
