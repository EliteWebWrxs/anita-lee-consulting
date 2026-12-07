import type { PortableTextBlock } from "next-sanity";
import type { HomeContent } from "@/lib/home/content";

export type SanityImage = {
  url: string | null;
  alt: string | null;
  decorative: boolean | null;
  width: number | null;
  height: number | null;
};

export type RichText = PortableTextBlock[];

export type Seo = {
  title: string | null;
  description: string | null;
  noIndex: boolean | null;
  image: SanityImage | null;
} | null;

export type Link = { label: string | null; href: string | null; openInNewTab: boolean | null };

export type SectionItem = { _key: string; title: string | null; text: string | null };

export type Section = {
  _key: string;
  _type: string;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  subheading?: string | null;
  richBody?: RichText | null;
  plainBody?: string | null;
  image?: SanityImage | null;
  actions?: Link[] | null;
  items?: SectionItem[] | null;
  faqs?: { _id: string; question: string | null; answer: RichText | null }[] | null;
  testimonials?: { _id: string; quote: string | null; personName: string | null; personRole: string | null }[] | null;
  caseStudies?: { _id: string; title: string | null; summary: string | null }[] | null;
  topics?: { _id: string; title: string | null; summary: string | null }[] | null;
};

export type Page = {
  _id: string;
  _updatedAt: string;
  title: string | null;
  slug: string | null;
  seo: Seo;
  sections: Section[] | null;
};

/** The home page document: SEO plus the typed `home` sections. */
export type HomePageDoc = {
  _id: string;
  _updatedAt: string;
  title: string | null;
  seo: Seo;
  home: Partial<HomeContent> | null;
};

export type SiteSettings = {
  siteTitle: string | null;
  tagline: string | null;
  contactEmail: string | null;
  mainNavigation: Link[] | null;
  footerColumns: { heading: string | null; links: Link[] | null }[] | null;
  footerText: string | null;
  socialLinks: { platform: string; url: string }[] | null;
  defaultSeo: Seo;
};

export type PostSummary = {
  _id: string;
  title: string | null;
  slug: string;
  publishedAt: string | null;
  excerpt: string | null;
};

export type Post = PostSummary & {
  _updatedAt: string;
  author: { name: string | null } | null;
  mainImage: SanityImage | null;
  body: RichText | null;
  relatedResource: { title: string | null; slug: string | null } | null;
  seo: Seo;
};

export type FreeResourceSummary = {
  _id: string;
  title: string | null;
  slug: string;
  resourceType: string | null;
  summary: string | null;
};

export type FreeResource = FreeResourceSummary & {
  headline: string | null;
  subheadline: string | null;
  benefits: string[] | null;
  body: RichText | null;
  image: SanityImage | null;
  formHeading: string | null;
  buttonLabel: string | null;
  consentText: string | null;
  seo: Seo;
};

export type FreeResourceThanks = {
  title: string | null;
  thankYouHeading: string | null;
  thankYouBody: RichText | null;
  deliveryMethod: "file" | "internal" | "external" | "email" | null;
  deliveryFileUrl: string | null;
  deliveryPath: string | null;
};

export type SitemapDoc = { slug: string; _updatedAt: string; noIndex: boolean | null };
