import type { Metadata } from "next";
import type { Seo } from "@/lib/content/types";
import { SITE_NAME } from "@/lib/site";

const TITLE_SUFFIX = ` | ${SITE_NAME}`;
const MAX_TITLE_LENGTH = 60;
const DEFAULT_DESCRIPTION = "Business guidance for clinicians starting, structuring and scaling their own businesses.";

export const DEFAULT_SOCIAL_IMAGE = {
  url: "/social/anita-lee-consulting.jpg",
  width: 1200,
  height: 630,
  alt: "Anita Lee Consulting. Align. Build. Create. Brass rings on a deep-teal background.",
};

export const NOINDEX: Metadata["robots"] = { index: false, follow: false };

/**
 * Page metadata from the Sanity `seo` object with code defaults
 * (docs/seo-plan.md section 3). The brand suffix is dropped when the title
 * would pass about 60 characters. Canonicals are relative to `metadataBase`.
 */
export function pageMetadata(input: {
  title: string;
  description?: string | null;
  path?: string;
  seo?: Seo;
  noIndex?: boolean;
}): Metadata {
  const title = input.seo?.title?.trim() || input.title;
  const description = input.seo?.description?.trim() || input.description?.trim() || DEFAULT_DESCRIPTION;
  const noIndex = Boolean(input.noIndex || input.seo?.noIndex);
  const image = input.seo?.image?.url
    ? [
        {
          url: input.seo.image.url,
          width: input.seo.image.width ?? undefined,
          height: input.seo.image.height ?? undefined,
          alt: input.seo.image.alt?.trim() || `${title} | ${SITE_NAME}`,
        },
      ]
    : [DEFAULT_SOCIAL_IMAGE];

  return {
    title: title.length + TITLE_SUFFIX.length > MAX_TITLE_LENGTH ? { absolute: title } : title,
    description,
    alternates: input.path && !noIndex ? { canonical: input.path } : undefined,
    robots: noIndex ? NOINDEX : undefined,
    openGraph: { title, description, url: input.path, siteName: SITE_NAME, type: "website", images: image },
    twitter: { card: "summary_large_image", title, description, images: image },
  };
}

/** Member, auth, admin and thank-you pages: functional titles, never indexed. */
export function privateMetadata(title: string): Metadata {
  return { title, robots: NOINDEX };
}
