/**
 * Pure validation helpers shared by schema types. Kept free of Sanity imports
 * so they can be unit tested.
 */

export const ALT_TEXT_MIN_LENGTH = 5;
export const ALT_TEXT_MAX_LENGTH = 160;

/**
 * Alt text is required whenever an image asset is set, unless the editor has
 * explicitly marked the image as decorative (rendered with alt=""), per the
 * SEO plan's image alt policy. Returns `true` when valid, or an error message.
 */
export function validateAltText(
  alt: string | undefined,
  hasAsset: boolean,
  decorative = false,
): true | string {
  if (!hasAsset || decorative) return true;
  const value = alt?.trim() ?? "";
  if (value === "") {
    return "Alt text is required. Describe what the image shows for people using screen readers.";
  }
  if (value.length < ALT_TEXT_MIN_LENGTH) {
    return `Alt text is too short to be useful (at least ${ALT_TEXT_MIN_LENGTH} characters).`;
  }
  if (/^(image|photo|picture|img)(\s+of)?$/i.test(value) || /\.(jpe?g|png|webp|gif|avif)$/i.test(value)) {
    return "Alt text should describe the image, not be a file name or the word \"image\".";
  }
  return true;
}

/** Mailchimp tag names: Mailchimp allows up to 100 characters. */
export const MAILCHIMP_TAG_MAX_LENGTH = 100;

export function validateMailchimpTag(tag: string | undefined): true | string {
  if (tag === undefined || tag.trim() === "") return true;
  if (tag.length > MAILCHIMP_TAG_MAX_LENGTH) {
    return `Mailchimp tags can be at most ${MAILCHIMP_TAG_MAX_LENGTH} characters.`;
  }
  if (tag !== tag.trim()) return "Remove spaces at the start or end of the tag.";
  return true;
}

/** Redirect paths: `from` must be a site-relative path. */
export function validateRedirectFrom(from: string | undefined): true | string {
  if (!from) return "Required.";
  if (!from.startsWith("/")) return "Must start with / (for example /old-page).";
  if (/\s/.test(from)) return "Must not contain spaces.";
  if (from.startsWith("/studio") || from.startsWith("/api")) {
    return "Cannot redirect Studio or API paths.";
  }
  return true;
}

/** Redirect destination: site-relative path or absolute http(s) URL. */
export function validateRedirectTo(
  to: string | undefined,
  from: string | undefined,
): true | string {
  if (!to) return "Required.";
  if (!to.startsWith("/") && !/^https?:\/\//.test(to)) {
    return "Must start with / or https://.";
  }
  if (/\s/.test(to)) return "Must not contain spaces.";
  if (from && to === from) return "Destination cannot be the same as the source.";
  return true;
}
