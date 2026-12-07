import "server-only";
import { fetchCourses } from "@/lib/courses/fetch";
import {
  SERVER_COURSE_CHECKOUT_QUERY,
  SERVER_COURSES_BY_PRICE_QUERY,
  SERVER_COURSES_COMMERCE_BY_ID_QUERY,
} from "@/lib/courses/queries";
import {
  CHALLENGE,
  challengeGrants,
  challengePriceId,
  courseGrant,
  isPriceId,
  parseDigitalProducts,
  productGrant,
  staticGrantForKey,
  staticPriceGrants,
  type Grant,
  type OfferRef,
} from "./catalog";

type CommerceCourse = {
  _id: string;
  title: string | null;
  slug: string | null;
  status?: string | null;
  stripePriceId?: string | null;
  mailchimpTag?: string | null;
};

export type ResolvedOffer = {
  ref: OfferRef;
  priceId: string;
  grants: Grant[];
  name: string;
  /** Where Stripe's "back" link goes. */
  cancelPath: string;
};

export class UnmappedPriceError extends Error {
  constructor(public readonly priceIds: string[]) {
    super("Stripe price is not mapped to any course or offer");
    this.name = "UnmappedPriceError";
  }
}

/**
 * Server-side offer lookup for checkout. Returns null when the offer is not
 * for sale (unknown, not open, or its price is not configured).
 */
export async function resolveOffer(ref: OfferRef): Promise<ResolvedOffer | null> {
  switch (ref.kind) {
    case "challenge": {
      const priceId = challengePriceId(ref.tier);
      if (!priceId) return null;
      const grants = challengeGrants(ref.tier);
      return { ref, priceId, grants, name: grants[grants.length - 1]?.name ?? CHALLENGE.name, cancelPath: `/${CHALLENGE.slug}` };
    }
    case "course": {
      const course = await fetchCourses<CommerceCourse>(SERVER_COURSE_CHECKOUT_QUERY, { slug: ref.slug });
      if (!course || course.status !== "open" || !isPriceId(course.stripePriceId)) return null;
      const grant = courseGrant(course);
      return { ref, priceId: course.stripePriceId, grants: [grant], name: grant.name, cancelPath: `/courses/${ref.slug}` };
    }
    case "product": {
      const product = parseDigitalProducts(process.env.STRIPE_DIGITAL_PRODUCTS).find((p) => p.key === ref.key);
      if (!product) return null;
      const grant = productGrant(product.key);
      return { ref, priceId: product.priceId, grants: [grant], name: grant.name, cancelPath: "/resources" };
    }
  }
}

/**
 * Webhook: price id -> grants, from env offers plus courses in the private
 * dataset (published perspective). Prices that match nothing are returned
 * in `unmapped`; the caller decides whether that is an error.
 */
export async function resolvePriceGrants(priceIds: string[]): Promise<{ grants: Map<string, Grant[]>; unmapped: string[] }> {
  const grants = new Map<string, Grant[]>();
  const statics = staticPriceGrants();
  const remaining: string[] = [];
  for (const id of new Set(priceIds)) {
    const found = statics.get(id);
    if (found) grants.set(id, found);
    else remaining.push(id);
  }
  if (remaining.length > 0) {
    const courses = await fetchCourses<CommerceCourse[]>(SERVER_COURSES_BY_PRICE_QUERY, { priceIds: remaining });
    if (courses === null) throw new Error("sanity_courses_not_configured");
    for (const course of courses) {
      if (!course.stripePriceId) continue;
      grants.set(course.stripePriceId, [...(grants.get(course.stripePriceId) ?? []), courseGrant(course)]);
    }
  }
  return { grants, unmapped: priceIds.filter((id) => !grants.has(id)) };
}

/** Entitlement keys -> grants (names and buyer tags) for the outbox worker. */
export async function describeGrantKeys(keys: string[]): Promise<Grant[]> {
  const result: Grant[] = [];
  const courseKeys: string[] = [];
  for (const key of new Set(keys)) {
    const grant = staticGrantForKey(key);
    if (grant) result.push(grant);
    else if (key.startsWith("product-")) result.push(productGrant(key.slice("product-".length)));
    else courseKeys.push(key);
  }
  if (courseKeys.length > 0) {
    const courses = (await fetchCourses<CommerceCourse[]>(SERVER_COURSES_COMMERCE_BY_ID_QUERY, { ids: courseKeys })) ?? [];
    for (const key of courseKeys) {
      const course = courses.find((c) => c._id === key);
      result.push(course ? courseGrant(course) : { key, kind: "course", slug: key, name: "Course", buyerTag: `cust_course_${key}` });
    }
  }
  return result;
}
