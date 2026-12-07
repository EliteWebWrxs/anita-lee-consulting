import { describe, expect, it } from "vitest";
import { DEFAULT_SOCIAL_IMAGE, NOINDEX, pageMetadata, privateMetadata } from "./metadata";

describe("social metadata", () => {
  it("gives public pages matching large-image Twitter and Open Graph previews", () => {
    const metadata = pageMetadata({ title: "Free resources", description: "Tools for clinicians.", path: "/resources" });
    expect(metadata.twitter).toEqual({ card: "summary_large_image", title: "Free resources", description: "Tools for clinicians.", images: [DEFAULT_SOCIAL_IMAGE] });
    expect(metadata.openGraph).toMatchObject({ title: "Free resources", description: "Tools for clinicians.", url: "/resources", images: [DEFAULT_SOCIAL_IMAGE] });
    expect(metadata.alternates?.canonical).toBe("/resources");
  });

  it("uses the page's custom SEO title, description, image and alt on both platforms", () => {
    const metadata = pageMetadata({ title: "Fallback", path: "/blog/example", seo: {
      title: "Custom title", description: "Custom description", noIndex: false,
      image: { url: "https://cdn.sanity.io/images/example/social.jpg", width: 1200, height: 630, alt: "Anita speaking", decorative: false },
    } });
    for (const social of [metadata.twitter, metadata.openGraph]) expect(social).toMatchObject({
      title: "Custom title", description: "Custom description",
      images: [{ url: "https://cdn.sanity.io/images/example/social.jpg", alt: "Anita speaking" }],
    });
  });

  it("keeps a useful fallback when optional SEO fields are empty", () => {
    const metadata = pageMetadata({ title: "Speaking", seo: { title: " ", description: " ", image: null, noIndex: null } });
    expect(metadata.twitter).toMatchObject({ title: "Speaking", images: [DEFAULT_SOCIAL_IMAGE] });
    expect(metadata.description).toBeTruthy();
  });

  it("preserves indexing restrictions without assigning a canonical to private pages", () => {
    const metadata = pageMetadata({ title: "Hidden", path: "/hidden", noIndex: true });
    expect(metadata.robots).toEqual(NOINDEX);
    expect(metadata.alternates).toBeUndefined();
    expect(privateMetadata("Account")).toEqual({ title: "Account", robots: NOINDEX });
  });
});
