import "server-only";
import { cache } from "react";
import { fetchPublic } from "./fetch";
import { HOME_PAGE_QUERY, PAGE_BY_SLUG_QUERY } from "./queries";
import type { HomePageDoc, Page } from "./types";

/** Deduped per request so generateMetadata and the page share one fetch. */
export const getPageBySlug = cache((slug: string) => fetchPublic<Page>(PAGE_BY_SLUG_QUERY, { slug }));

export const getHomePage = cache(() => fetchPublic<HomePageDoc>(HOME_PAGE_QUERY));
