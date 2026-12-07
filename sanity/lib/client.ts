import "server-only";
import { createClient } from "next-sanity";
import { readEnv } from "@/lib/integrations/env";
import { sanityEnv } from "../env";
import { STUDIO_BASE_PATH } from "../studio-paths";

/** Server-only client for the shared dataset, including authenticated published reads. */
export const client = createClient({
  projectId: sanityEnv.projectId,
  dataset: sanityEnv.dataset,
  apiVersion: sanityEnv.apiVersion,
  useCdn: true,
  token: readEnv("SANITY_API_READ_TOKEN") ?? undefined,
  perspective: "published",
  stega: { studioUrl: STUDIO_BASE_PATH },
});
