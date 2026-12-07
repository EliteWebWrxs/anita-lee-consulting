import { IMAGE_FIELDS, richTextProjection, SEO_FIELDS } from "../content/fragments";

/**
 * Queries for the shared production dataset. Two kinds, kept apart on purpose:
 *
 * PUBLIC_* : explicit allow-lists of sales and outline fields. Never `...`,
 *            never lesson `body`, `video` or `downloads`, never asset URLs of
 *            lesson files. Safe to render for anyone.
 * MEMBER_* : only run AFTER `has_course_access` returned true for the
 *            member's own session (lib/members/guards.ts).
 */

const PUBLIC_COURSE_CARD = /* groq */ `_id, title, "slug": slug.current, status, summary, priceDisplay, "image": image${IMAGE_FIELDS}`;

/** Lesson titles and summaries only: the curriculum outline shown on the sales page. */
const PUBLIC_OUTLINE = /* groq */ `"modules": modules[]->{
  _id,
  title,
  summary,
  "lessons": lessons[]->{ _id, title, "slug": slug.current, summary }
}`;

export const PUBLIC_COURSE_CATALOG_QUERY = /* groq */ `*[_type == "course" && status in ["comingSoon", "open"] && defined(slug.current)]
  | order(title asc){ ${PUBLIC_COURSE_CARD} }`;

export const PUBLIC_COURSE_SALES_QUERY = /* groq */ `*[_type == "course" && slug.current == $slug && status in ["comingSoon", "open", "closed"]][0]{
  ${PUBLIC_COURSE_CARD},
  _updatedAt,
  headline,
  subheadline,
  outcomes,
  audience,
  notFor,
  "salesBody": ${richTextProjection("salesBody")},
  "salesFaqs": salesFaqs[]{ _key, question, answer },
  ${PUBLIC_OUTLINE},
  ${SEO_FIELDS}
}`;

/** Course id and outline by slug. Used to find the `course_key` before the access check. */
export const PUBLIC_COURSE_OUTLINE_QUERY = /* groq */ `*[_type == "course" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  ${PUBLIC_OUTLINE}
}`;

/** Titles and slugs for a member's courses (dashboard). Outline fields only. */
export const PUBLIC_COURSES_BY_ID_QUERY = /* groq */ `*[_type == "course" && _id in $ids]{
  _id,
  title,
  "slug": slug.current,
  ${PUBLIC_OUTLINE}
}`;

/** Course ids for the admin grant form. */
export const PUBLIC_COURSE_KEYS_QUERY = /* groq */ `*[_type == "course" && defined(slug.current)] | order(title asc){ _id, title, status }`;

/** Which courses contain a lesson (ids only). Used by the downloads route before the access check. */
export const PUBLIC_COURSE_KEYS_FOR_LESSON_QUERY = /* groq */ `*[_type == "course" && $lessonId in modules[]->lessons[]._ref]._id`;

/** Sitemap: indexable sales pages (docs/seo-plan.md 5.1). */
export const PUBLIC_COURSE_SITEMAP_QUERY = /* groq */ `*[_type == "course" && status in ["comingSoon", "open", "closed"] && defined(slug.current)]{
  "slug": slug.current, _updatedAt, "noIndex": seo.noIndex
}`;

/**
 * PAID. Lesson text and download metadata. Run only after has_course_access.
 * The video id and download asset URLs are deliberately NOT projected: the
 * page never needs them. The video id is read by getSignedPlayback and the
 * file URL by the downloads route, both server-side.
 */
export const MEMBER_LESSON_CONTENT_QUERY = /* groq */ `*[_type == "lesson" && _id == $lessonId][0]{
  _id,
  title,
  "slug": slug.current,
  summary,
  "body": ${richTextProjection("body")},
  "hasVideo": defined(video.videoId),
  "durationSeconds": video.durationSeconds,
  "downloads": downloads[]{ _key, title, "extension": file.asset->extension, "size": file.asset->size }
}`;

/** PAID. One download's file, server-side only (streamed by the downloads route). */
export const MEMBER_DOWNLOAD_FILE_QUERY = /* groq */ `*[_type == "lesson" && _id == $lessonId][0].downloads[_key == $downloadKey][0]{
  title,
  "url": file.asset->url,
  "mimeType": file.asset->mimeType,
  "extension": file.asset->extension
}`;

/** Fields a public query must never contain (checked by tests). */
export const PAID_FIELD_NAMES = ["body", "video", "videoId", "downloads", "file.asset", "stripePriceId"] as const;

/**
 * SERVER (commerce). Never rendered: used by the checkout action and the
 * Stripe webhook to map a course to its Stripe price. `stripePriceId` is
 * not secret, but it is kept out of PUBLIC_* queries so the client never
 * chooses or sees which price is charged.
 */
export const SERVER_COURSE_CHECKOUT_QUERY = /* groq */ `*[_type == "course" && slug.current == $slug][0]{
  _id, title, "slug": slug.current, status, stripePriceId, mailchimpTag
}`;

/** SERVER. Courses unlocked by the given Stripe price ids (webhook). */
export const SERVER_COURSES_BY_PRICE_QUERY = /* groq */ `*[_type == "course" && stripePriceId in $priceIds]{
  _id, title, "slug": slug.current, stripePriceId, mailchimpTag
}`;

/** SERVER. Names and buyer tags for course keys (outbox emails and Mailchimp tags). */
export const SERVER_COURSES_COMMERCE_BY_ID_QUERY = /* groq */ `*[_type == "course" && _id in $ids]{
  _id, title, "slug": slug.current, mailchimpTag
}`;

/**
 * PAID. The lesson's video host id, read ONLY by getSignedPlayback after
 * has_course_access passed. Never sent to the browser except as the Mux
 * playback id paired with a short-lived signed token.
 */
export const MEMBER_LESSON_VIDEO_QUERY = /* groq */ `*[_type == "lesson" && _id == $lessonId][0].video{ provider, videoId, durationSeconds }`;
