import type { RichText, SanityImage, Seo } from "../content/types";

export type CourseStatus = "draft" | "comingSoon" | "open" | "closed";

export type OutlineLesson = { _id: string; title: string | null; slug: string | null; summary: string | null };
export type OutlineModule = { _id: string; title: string | null; summary: string | null; lessons: OutlineLesson[] | null };

export type CourseCard = {
  _id: string;
  title: string | null;
  slug: string;
  status: CourseStatus | null;
  summary: string | null;
  priceDisplay: string | null;
  image: SanityImage | null;
};

export type CourseSalesPage = CourseCard & {
  _updatedAt: string;
  headline: string | null;
  subheadline: string | null;
  outcomes: string[] | null;
  audience: string[] | null;
  notFor: string[] | null;
  salesBody: RichText | null;
  salesFaqs: { _key: string; question: string | null; answer: string | null }[] | null;
  modules: OutlineModule[] | null;
  seo: Seo;
};

export type CourseOutline = {
  _id: string;
  title: string | null;
  slug: string | null;
  modules: OutlineModule[] | null;
};

export type MemberLessonContent = {
  _id: string;
  title: string | null;
  slug: string | null;
  summary: string | null;
  body: RichText | null;
  hasVideo: boolean;
  durationSeconds: number | null;
  downloads: { _key: string; title: string | null; extension: string | null; size: number | null }[] | null;
};

export type MemberDownloadFile = {
  title: string | null;
  url: string | null;
  mimeType: string | null;
  extension: string | null;
};
