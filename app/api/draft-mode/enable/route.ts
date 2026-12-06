import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { previewNotConfigured } from "@/sanity/lib/preview-not-configured";
import { sanityEnv } from "@/sanity/env";
import { client } from "@/sanity/lib/client";

/**
 * Enables draft mode for the Website workspace's Presentation tool. The
 * request is validated against a short-lived secret that the Studio stores in
 * the public dataset; the token is needed to read it and stays server-side.
 */
const token = process.env.SANITY_API_READ_TOKEN;

export const { GET } =
  sanityEnv.isConfigured && token
    ? defineEnableDraftMode({ client: client.withConfig({ token }) })
    : { GET: previewNotConfigured };
