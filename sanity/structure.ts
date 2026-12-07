import { CogIcon } from "@sanity/icons/Cog";
import type { StructureResolver } from "sanity/structure";
import { SITE_SETTINGS_ID } from "./schemaTypes/documents/siteSettings";

/** All content in one Studio and one dataset. */
export const studioStructure: StructureResolver = (S) =>
  S.list()
    .title("Anita Lee Consulting")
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
      S.divider(),
      S.documentTypeListItem("course").title("Courses"),
      S.documentTypeListItem("module").title("Modules"),
      S.documentTypeListItem("lesson").title("Lessons"),
    ]);
