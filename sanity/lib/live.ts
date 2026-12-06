import "server-only";
import { defineLive } from "next-sanity/live";
import { client } from "./client";

/**
 * Live content for the PUBLIC dataset.
 *
 * `browserToken` is deliberately false: on non-Enterprise plans a Viewer token
 * can read every dataset in the project, including the private courses
 * dataset, so it must never reach a browser. Live draft previews still work
 * inside the Presentation tool, which supplies the editor's own session.
 */
export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: process.env.SANITY_API_READ_TOKEN || false,
  browserToken: false,
});
