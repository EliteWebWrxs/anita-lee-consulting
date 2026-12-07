/**
 * JSON-LD builders (docs/seo-plan.md section 4). Every page passes in what it
 * shows, so markup can't drift from the visible content. Only approved facts:
 * no address, telephone, credentials, awards, ratings or reviews until Anita
 * supplies and approves them. Entities are linked by `@id`.
 */
import { FOOTER_COPY } from "@/lib/content/microcopy";
import { parseNeeded } from "@/lib/content/needed";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export type JsonLdNode = { "@type": string | string[]; "@id"?: string; [key: string]: unknown };

export const ORGANIZATION_ID = absoluteUrl("/#organization");
export const WEBSITE_ID = absoluteUrl("/#website");
export const PERSON_ID = absoluteUrl("/about#person");

const ORG_EMAIL = "info@anitaleeconsulting.com";
const LOGO_URL = absoluteUrl("/images/seal.png");

/** One canonical entity description (seo-plan 6.1), the same line the footer shows. */
export const ENTITY_DESCRIPTION: string = FOOTER_COPY.entityLine;

const ref = (id: string) => ({ "@id": id });

/** Site-wide: WebSite + ProfessionalService (root layout). `sameAs` only lists verified live profiles. */
export function siteGraph(sameAs: string[]): JsonLdNode[] {
  return [
    { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE_NAME, url: absoluteUrl("/"), publisher: ref(ORGANIZATION_ID) },
    {
      "@type": "ProfessionalService",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      url: absoluteUrl("/"),
      logo: { "@type": "ImageObject", url: LOGO_URL, width: 720, height: 720 },
      image: LOGO_URL,
      description: ENTITY_DESCRIPTION,
      email: ORG_EMAIL,
      founder: ref(PERSON_ID),
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
  ];
}

type PageInput = { path: string; name: string; description?: string };

/** A page node (`WebPage`, `AboutPage`, `ContactPage`, `CollectionPage`…) linked to the site. */
export function webPage({ path, name, description }: PageInput, type = "WebPage", extra: Record<string, unknown> = {}): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    ...(description ? { description } : {}),
    isPartOf: ref(WEBSITE_ID),
    about: ref(ORGANIZATION_ID),
    ...extra,
  };
}

export type Crumb = { name: string; path: string };

/** Must match the visible trail (components/site/breadcrumbs.tsx renders both). */
export function breadcrumbList(trail: Crumb[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/** About: AboutPage + Person. No alumniOf, hasCredential or award (seo-plan 4). */
export function aboutGraph(input: PageInput & { jobTitle: string; image: string; sameAs: string[] }): JsonLdNode[] {
  return [
    webPage(input, "AboutPage", { mainEntity: ref(PERSON_ID) }),
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Anita Lee",
      url: absoluteUrl("/about"),
      jobTitle: input.jobTitle,
      image: absoluteUrl(input.image),
      worksFor: ref(ORGANIZATION_ID),
      ...(input.sameAs.length > 0 ? { sameAs: input.sameAs } : {}),
    },
  ];
}

/** Consulting, speaking: a Service from the organisation. Never `offers` unless a price is on the page. */
export function serviceGraph(input: PageInput & { serviceType: string; audience?: string }): JsonLdNode[] {
  return [
    webPage(input, "WebPage", { mainEntity: ref(`${absoluteUrl(input.path)}#service`) }),
    {
      "@type": "Service",
      "@id": `${absoluteUrl(input.path)}#service`,
      name: input.name,
      serviceType: input.serviceType,
      ...(input.description ? { description: input.description } : {}),
      provider: ref(ORGANIZATION_ID),
      ...(input.audience ? { audience: { "@type": "Audience", audienceType: input.audience } } : {}),
    },
  ];
}

export type PriceShown = { price: string; currency: "USD"; name?: string; url: string };

/** Turns "$97" or "$1,200" into "97" / "1200"; null when the text isn't a plain price. */
export function priceValue(display: string | null | undefined): string | null {
  const match = display?.trim().match(/^\$\s?(\d{1,3}(?:,\d{3})*|\d+)(\.\d{2})?$/);
  const whole = match?.[1];
  return whole ? `${whole.replace(/,/g, "")}${match?.[2] ?? ""}` : null;
}

function offer(o: PriceShown): Record<string, unknown> {
  return {
    "@type": "Offer",
    ...(o.name ? { name: o.name } : {}),
    price: o.price,
    priceCurrency: o.currency,
    url: absoluteUrl(o.url),
  };
}

/** Challenge without confirmed dates: WebPage + Service with the offers shown on the page (not Event). */
export function offerServiceGraph(input: PageInput & { serviceType: string; offers: PriceShown[] }): JsonLdNode[] {
  return serviceGraph(input).map((node) => (node["@type"] === "Service" ? { ...node, offers: input.offers.map(offer) } : node));
}

/** Courses index: CollectionPage with an ItemList of courses. */
export function collectionGraph(input: PageInput, items: { name: string; path: string }[]): JsonLdNode[] {
  return [
    webPage(input, "CollectionPage", {
      mainEntity: {
        "@type": "ItemList",
        itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, url: absoluteUrl(item.path) })),
      },
    }),
  ];
}

/** Course sales page. `offers` only when the price is on the page; no ratings, no CE claims. */
export function courseGraph(input: PageInput & { offer?: PriceShown }): JsonLdNode[] {
  return [
    webPage(input, "WebPage", { mainEntity: ref(`${absoluteUrl(input.path)}#course`) }),
    {
      "@type": "Course",
      "@id": `${absoluteUrl(input.path)}#course`,
      name: input.name,
      description: input.description ?? input.name,
      provider: ref(ORGANIZATION_ID),
      ...(input.offer ? { offers: offer(input.offer) } : {}),
    },
  ];
}

/** Blog post. Dates must be real (from the CMS). */
export function blogPostingGraph(
  input: PageInput & { datePublished: string; dateModified: string; image?: string | null },
): JsonLdNode[] {
  const url = absoluteUrl(input.path);
  return [
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: input.name,
      ...(input.description ? { description: input.description } : {}),
      datePublished: input.datePublished,
      dateModified: input.dateModified,
      author: ref(PERSON_ID),
      publisher: ref(ORGANIZATION_ID),
      mainEntityOfPage: url,
      ...(input.image ? { image: input.image } : {}),
    },
  ];
}

/** Calculator page: WebPage + a free WebApplication (seo-plan 4, "Free resource"). */
export function webApplicationGraph(input: PageInput): JsonLdNode[] {
  const url = absoluteUrl(input.path);
  return [
    webPage(input, "WebPage", { mainEntity: ref(`${url}#app`) }),
    {
      "@type": "WebApplication",
      "@id": `${url}#app`,
      name: input.name,
      url,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      provider: ref(ORGANIZATION_ID),
    },
  ];
}

/** True when the text is final copy (no `[NEEDED]` marker), so it may go into markup. */
export function isFinal(text: string | null | undefined): text is string {
  const parts = parseNeeded(text);
  return parts.length > 0 && parts.every((part) => part.kind === "text");
}

/**
 * FAQPage only for Q&As visible on the page (seo-plan 4). Pairs that still
 * hold a `[NEEDED]` marker are left out (they aren't shown in production).
 */
export function faqGraph(faqs: { question: string; answer: string }[]): JsonLdNode[] {
  const ready = faqs.filter((f) => isFinal(f.question) && isFinal(f.answer));
  if (ready.length === 0) return [];
  return [
    {
      "@type": "FAQPage",
      mainEntity: ready.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];
}

/** `{ "@context", "@graph" }`, safe to inline in a <script> tag. */
export function serializeJsonLd(nodes: JsonLdNode[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
}
