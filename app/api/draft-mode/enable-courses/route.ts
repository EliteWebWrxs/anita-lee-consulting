import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { previewNotConfigured } from "@/sanity/lib/preview-not-configured";
import { sanityEnv } from "@/sanity/env";
import { coursesClient } from "@/sanity/lib/courses-client";

/**
 * Enables draft mode for the Courses workspace (course sales pages). The
 * preview secret lives in the private courses dataset, so it is validated with
 * the courses client. Draft mode never bypasses member entitlement checks.
 */
export const { GET } =
  sanityEnv.isConfigured && coursesClient.config().token
    ? defineEnableDraftMode({ client: coursesClient })
    : { GET: previewNotConfigured };
