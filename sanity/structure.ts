import { CogIcon } from "@sanity/icons/Cog";
import type { StructureResolver } from "sanity/structure";
import { SITE_SETTINGS_ID } from "./schemaTypes/documents/siteSettings";

/** Desk structure for the public "website" workspace. */
export const websiteStructure: StructureResolver = (S) =>
  S.list()
    .title("Website")
    .items([
      S.listItem()
        .title("Site settings")
        .id(SITE_SETTINGS_ID)
        .icon(CogIcon)
        .child(S.document().schemaType("siteSettings").documentId(SITE_SETTINGS_ID).title("Site settings")),
      S.divider(),
      S.documentTypeListItem("page").title("Pages"),
      S.documentTypeListItem("freeResource").title("Free resources"),
      S.divider(),
      S.documentTypeListItem("post").title("Articles"),
      S.documentTypeListItem("category").title("Categories"),
      S.documentTypeListItem("author").title("Authors"),
      S.divider(),
      S.documentTypeListItem("testimonial").title("Testimonials"),
      S.documentTypeListItem("caseStudy").title("Case studies"),
      S.documentTypeListItem("faq").title("FAQs"),
      S.divider(),
      S.documentTypeListItem("speakingTopic").title("Speaking topics"),
      S.documentTypeListItem("event").title("Events"),
      S.divider(),
      S.documentTypeListItem("redirect").title("Redirects"),
    ]);

/** Desk structure for the private "courses" workspace. */
export const coursesStructure: StructureResolver = (S) =>
  S.list()
    .title("Courses")
    .items([
      S.documentTypeListItem("course").title("Courses"),
      S.documentTypeListItem("module").title("Modules"),
      S.documentTypeListItem("lesson").title("Lessons"),
    ]);
