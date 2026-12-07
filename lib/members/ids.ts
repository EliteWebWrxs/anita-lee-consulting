/**
 * Published Sanity document id, as stored in Supabase `course_key` /
 * `lesson_key` (docs/backend.md section 1). Drafts and versions are rejected.
 */
const SANITY_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

export function isPublishedSanityId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    SANITY_ID_PATTERN.test(value) &&
    !value.startsWith("drafts.") &&
    !value.startsWith("versions.")
  );
}

/** URL slugs from Sanity's slug field: lowercase words and hyphens. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= 96 && SLUG_PATTERN.test(value);
}

/** Lesson download `_key` from a Sanity array item. */
const ARRAY_KEY_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

export function isArrayKey(value: unknown): value is string {
  return typeof value === "string" && ARRAY_KEY_PATTERN.test(value);
}
