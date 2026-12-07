/** GROQ projection fragments shared by both datasets. Structure only, no paid fields. */

export const IMAGE_FIELDS = /* groq */ `{
  "url": asset->url,
  alt,
  decorative,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height
}`;

/** Portable Text with image URLs resolved. */
export const richTextProjection = (field: string) => /* groq */ `${field}[]{
  ...,
  _type == "accessibleImage" => {
    "url": asset->url,
    alt,
    decorative,
    "width": asset->metadata.dimensions.width,
    "height": asset->metadata.dimensions.height
  }
}`;

export const SEO_FIELDS = /* groq */ `seo{ title, description, noIndex, "image": image${IMAGE_FIELDS} }`;

export const LINK_FIELDS = /* groq */ `{ label, href, openInNewTab }`;
