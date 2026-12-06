import { createClient } from "next-sanity";
import { sanityEnv } from "../env";
import { STUDIO_PATHS } from "../studio-paths";

/**
 * Client for the PUBLIC marketing dataset. No token: published content is
 * served from the API CDN. Draft reads go through `sanityFetch` in ./live,
 * which adds the server token only when draft mode is on.
 */
export const client = createClient({
  projectId: sanityEnv.projectId,
  dataset: sanityEnv.dataset,
  apiVersion: sanityEnv.apiVersion,
  useCdn: true,
  perspective: "published",
  stega: { studioUrl: STUDIO_PATHS.website },
});
