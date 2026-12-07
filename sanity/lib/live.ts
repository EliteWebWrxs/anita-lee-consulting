import "server-only";
import { defineLive } from "next-sanity/live";
import { client } from "./client";

/**
 * Server-authenticated reads from the shared dataset. The token must never
 * reach a browser because it can read paid lessons. Studio preview uses the
 * editor's own session; public pages receive only their query projections.
 */
export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: process.env.SANITY_API_READ_TOKEN || false,
  browserToken: false,
});
