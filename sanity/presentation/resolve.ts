import { defineDocuments, defineLocations, type PresentationPluginOptions } from "sanity/presentation";
import { routes } from "../../lib/routes";
import { SITE_SETTINGS_ID } from "../schemaTypes/documents/siteSettings";

type Resolve = NonNullable<PresentationPluginOptions["resolve"]>;

/** Maps website documents to the URLs that show them, and back. */
export const websiteResolve: Resolve = {
  mainDocuments: defineDocuments([
    {
      route: routes.home(),
      filter: `_id == *[_id == "${SITE_SETTINGS_ID}"][0].homePage._ref`,
    },
    { route: routes.post(":slug"), filter: `_type == "post" && slug.current == $slug` },
    { route: routes.freeResource(":slug"), filter: `_type == "freeResource" && slug.current == $slug` },
    { route: routes.page(":slug"), filter: `_type == "page" && slug.current == $slug` },
  ]),
  locations: {
    page: defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (doc) => ({
        locations: doc?.slug ? [{ title: doc.title || "Untitled", href: routes.page(doc.slug) }] : [],
      }),
    }),
    post: defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (doc) => ({
        locations: [
          ...(doc?.slug ? [{ title: doc.title || "Untitled", href: routes.post(doc.slug) }] : []),
          { title: "All articles", href: routes.blogIndex() },
        ],
      }),
    }),
    freeResource: defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (doc) => ({
        locations: [
          ...(doc?.slug ? [{ title: doc.title || "Untitled", href: routes.freeResource(doc.slug) }] : []),
          { title: "All resources", href: routes.resourcesIndex() },
        ],
      }),
    }),
    siteSettings: defineLocations({
      message: "Site settings appear on every page.",
      tone: "positive",
      locations: [{ title: "Home", href: routes.home() }],
    }),
  },
};

/** Course sales pages only. Lessons are member pages and are not previewed here. */
export const coursesResolve: Resolve = {
  mainDocuments: defineDocuments([
    { route: routes.course(":slug"), filter: `_type == "course" && slug.current == $slug` },
  ]),
  locations: {
    course: defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (doc) => ({
        locations: [
          ...(doc?.slug ? [{ title: doc.title || "Untitled", href: routes.course(doc.slug) }] : []),
          { title: "All courses", href: routes.coursesIndex() },
        ],
      }),
    }),
  },
};

/** Public website and course sales-page previews share one Studio. */
export const studioResolve: Resolve = {
  mainDocuments: defineDocuments([
    { route: routes.home(), filter: `_id == *[_id == "${SITE_SETTINGS_ID}"][0].homePage._ref` },
    { route: routes.post(":slug"), filter: `_type == "post" && slug.current == $slug` },
    { route: routes.freeResource(":slug"), filter: `_type == "freeResource" && slug.current == $slug` },
    { route: routes.page(":slug"), filter: `_type == "page" && slug.current == $slug` },
    { route: routes.course(":slug"), filter: `_type == "course" && slug.current == $slug` },
  ]),
  locations: { ...websiteResolve.locations, ...coursesResolve.locations },
};
