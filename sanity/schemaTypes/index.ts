import { caseStudy } from "./documents/caseStudy";
import { author } from "./documents/author";
import { category } from "./documents/category";
import { event } from "./documents/event";
import { faq } from "./documents/faq";
import { freeResource } from "./documents/freeResource";
import { page } from "./documents/page";
import { post } from "./documents/post";
import { redirect } from "./documents/redirect";
import { siteSettings } from "./documents/siteSettings";
import { speakingTopic } from "./documents/speakingTopic";
import { testimonial } from "./documents/testimonial";
import { course } from "./courses/course";
import { lesson } from "./courses/lesson";
import { courseModule } from "./courses/module";
import { accessibleImage } from "./objects/accessibleImage";
import { homeContent } from "./objects/homeContent";
import { link } from "./objects/link";
import { richText } from "./objects/richText";
import { seo } from "./objects/seo";
import { pageSectionTypes } from "./sections";

const sharedObjectTypes = [accessibleImage, seo, link, richText];

/** Schema for the PUBLIC "website" workspace (marketing dataset). */
export const websiteSchemaTypes = [
  ...sharedObjectTypes,
  ...pageSectionTypes,
  homeContent,
  siteSettings,
  page,
  post,
  author,
  category,
  testimonial,
  caseStudy,
  faq,
  speakingTopic,
  event,
  freeResource,
  redirect,
];

/** Schema for the PRIVATE "courses" workspace (paid content dataset). */
export const coursesSchemaTypes = [...sharedObjectTypes, course, courseModule, lesson];
