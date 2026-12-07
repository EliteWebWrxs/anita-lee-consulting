import { IMAGE_FIELDS, LINK_FIELDS, richTextProjection, SEO_FIELDS } from "./fragments";

/** Queries for the PUBLIC marketing dataset. */

const SECTION_FIELDS = /* groq */ `{
  _key,
  _type,
  eyebrow,
  heading,
  intro,
  subheading,
  _type in ["textSection", "mediaTextSection"] => { "richBody": ${richTextProjection("body")} },
  _type == "callToActionSection" => { "plainBody": body },
  "image": image${IMAGE_FIELDS},
  "actions": coalesce(actions, [action])[defined(href)]${LINK_FIELDS},
  "items": coalesce(offers[]{ _key, title, "text": summary }, steps[]{ _key, title, "text": body }),
  "faqs": faqs[]->{ _id, question, answer },
  "testimonials": testimonials[@->permissionToPublish == true]->{ _id, quote, personName, personRole },
  "caseStudies": caseStudies[@->permissionToPublish == true]->{ _id, title, summary },
  "topics": topics[]->{ _id, title, summary }
}`;

const PAGE_FIELDS = /* groq */ `{
  _id,
  _updatedAt,
  title,
  "slug": slug.current,
  ${SEO_FIELDS},
  "sections": sections[]${SECTION_FIELDS}
}`;

export const SITE_SETTINGS_QUERY = /* groq */ `*[_id == "siteSettings"][0]{
  siteTitle,
  tagline,
  contactEmail,
  "mainNavigation": mainNavigation[]${LINK_FIELDS},
  "footerColumns": footerColumns[]{ heading, "links": links[]${LINK_FIELDS} },
  footerText,
  "socialLinks": socialLinks[active == true]{ platform, url },
  "defaultSeo": defaultSeo{ title, description, noIndex, "image": image${IMAGE_FIELDS} }
}`;

const LINK = /* groq */ `{ label, href }`;

/** Typed homepage sections (lib/home/content.ts). Unset fields come back null and fall back in code. */
const HOME_FIELDS = /* groq */ `"home": home{
  seo,
  "speakerLink": speakerLink${LINK},
  "hero": hero{ ..., "primary": primary${LINK}, "secondary": secondary${LINK}, "chips": chips[]{ value, label, line, "links": links[]${LINK} } },
  "path": path{ heading, intro, pullLine, "arcs": arcs[]{ key, name, line, "links": links[]${LINK} } },
  "challenge": challenge{ eyebrow, heading, body, "days": days[]{ label, line }, "facts": facts[]{ label, value }, closingLine, "primary": primary${LINK}, "secondary": secondary${LINK} },
  "tools": tools{ heading, "calculator": calculator{ title, body, note, "cta": cta${LINK} }, "quiz": quiz{ title, body, note, "cta": cta${LINK} } },
  "about": about{ heading, body, quote, credentials, imageAlt, "link": link${LINK} },
  "speaking": speaking{ heading, body, imageAlt, "link": link${LINK} },
  signup
}`;

export const HOME_PAGE_QUERY = /* groq */ `*[_id == "siteSettings"][0].homePage->{
  _id,
  _updatedAt,
  title,
  ${SEO_FIELDS},
  ${HOME_FIELDS}
}`;

export const PAGE_BY_SLUG_QUERY = /* groq */ `*[_type == "page" && slug.current == $slug][0]${PAGE_FIELDS}`;

const POST_SUMMARY_FIELDS = /* groq */ `_id, title, "slug": slug.current, publishedAt, excerpt`;

export const POSTS_QUERY = /* groq */ `*[_type == "post" && defined(slug.current) && seo.noIndex != true]
  | order(publishedAt desc)[0...50]{ ${POST_SUMMARY_FIELDS} }`;

export const POST_BY_SLUG_QUERY = /* groq */ `*[_type == "post" && slug.current == $slug][0]{
  ${POST_SUMMARY_FIELDS},
  _updatedAt,
  "author": author->{ name },
  "mainImage": mainImage${IMAGE_FIELDS},
  "body": ${richTextProjection("body")},
  "relatedResource": relatedResource->{ title, "slug": slug.current },
  ${SEO_FIELDS}
}`;

const RESOURCE_SUMMARY_FIELDS = /* groq */ `_id, title, "slug": slug.current, resourceType, summary`;

export const FREE_RESOURCES_QUERY = /* groq */ `*[_type == "freeResource" && defined(slug.current) && seo.noIndex != true]
  | order(title asc){ ${RESOURCE_SUMMARY_FIELDS} }`;

export const FREE_RESOURCE_BY_SLUG_QUERY = /* groq */ `*[_type == "freeResource" && slug.current == $slug][0]{
  ${RESOURCE_SUMMARY_FIELDS},
  headline,
  subheadline,
  benefits,
  "body": ${richTextProjection("body")},
  "image": image${IMAGE_FIELDS},
  formHeading,
  buttonLabel,
  consentText,
  ${SEO_FIELDS}
}`;

export const FREE_RESOURCE_THANKS_QUERY = /* groq */ `*[_type == "freeResource" && slug.current == $slug][0]{
  title,
  thankYouHeading,
  "thankYouBody": ${richTextProjection("thankYouBody")},
  deliveryMethod,
  "deliveryFileUrl": deliveryFile.asset->url,
  deliveryPath
}`;

/** SERVER. The Mailchimp tag for a free resource (signup action). Not rendered. */
export const FREE_RESOURCE_SIGNUP_QUERY = /* groq */ `*[_type == "freeResource" && slug.current == $slug][0]{
  "slug": slug.current, mailchimpTag
}`;

/** Sitemap: real `_updatedAt` for lastmod, and the noindex flag (docs/seo-plan.md 5.1). */
export const SITEMAP_QUERY = /* groq */ `{
  "pages": *[_type == "page" && defined(slug.current)]{ "slug": slug.current, _updatedAt, "noIndex": seo.noIndex },
  "home": *[_id == "siteSettings"][0].homePage->{ "slug": "", _updatedAt, "noIndex": seo.noIndex },
  "posts": *[_type == "post" && defined(slug.current)]{ "slug": slug.current, _updatedAt, "noIndex": seo.noIndex },
  "resources": *[_type == "freeResource" && defined(slug.current)]{ "slug": slug.current, _updatedAt, "noIndex": seo.noIndex }
}`;
