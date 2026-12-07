import "server-only";
import { cache } from "react";
import { fetchPublic } from "./fetch";
import { FREE_RESOURCE_BY_SLUG_QUERY, FREE_RESOURCE_THANKS_QUERY } from "./queries";
import type { FreeResource, FreeResourceThanks } from "./types";

export const getFreeResource = cache((slug: string) => fetchPublic<FreeResource>(FREE_RESOURCE_BY_SLUG_QUERY, { slug }));

export const getFreeResourceThanks = cache((slug: string) =>
  fetchPublic<FreeResourceThanks>(FREE_RESOURCE_THANKS_QUERY, { slug }),
);
