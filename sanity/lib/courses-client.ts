import "server-only";
import { createClient } from "next-sanity";
import { sanityEnv } from "../env";
import { STUDIO_PATHS } from "../studio-paths";

/**
 * Client for the PRIVATE courses dataset (course, module, lesson).
 *
 * Server-only. The dataset is private, so every read needs
 * SANITY_COURSES_READ_TOKEN. Lesson body, video ids and download files must
 * only leave the server after an entitlement check (see docs/sanity.md).
 * Never pass results from this client to a client component unfiltered.
 */
export const coursesClient = createClient({
  projectId: sanityEnv.projectId,
  dataset: sanityEnv.coursesDataset,
  apiVersion: sanityEnv.apiVersion,
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_COURSES_READ_TOKEN,
  stega: { studioUrl: STUDIO_PATHS.courses },
});
