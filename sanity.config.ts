"use client";

/** One embedded Studio at /studio for the production dataset. */
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { sanityEnv } from "./sanity/env";
import { studioResolve } from "./sanity/presentation/resolve";
import { schemaTypes } from "./sanity/schemaTypes";
import { SITE_SETTINGS_ID } from "./sanity/schemaTypes/documents/siteSettings";
import { studioStructure } from "./sanity/structure";
import { STUDIO_BASE_PATH } from "./sanity/studio-paths";

const SINGLETON_TYPES = new Set(["siteSettings"]);
const SINGLETON_ACTIONS = new Set(["publish", "discardChanges", "restore"]);

const shared = {
  projectId: sanityEnv.projectId,
  apiVersion: sanityEnv.apiVersion,
};

export default defineConfig({
  name: "production",
  title: "Anita Lee Consulting",
  basePath: STUDIO_BASE_PATH,
  projectId: shared.projectId,
  dataset: sanityEnv.dataset,
  plugins: [
    structureTool({ structure: studioStructure }),
    presentationTool({
      resolve: studioResolve,
      previewUrl: { previewMode: { enable: "/api/draft-mode/enable" } },
    }),
    visionTool({ defaultApiVersion: shared.apiVersion }),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
  },
  document: {
    actions: (input, context) =>
      SINGLETON_TYPES.has(context.schemaType)
        ? input.filter(({ action }) => action !== undefined && SINGLETON_ACTIONS.has(action))
        : input,
    newDocumentOptions: (prev, { creationContext }) =>
      creationContext.type === "global"
        ? prev.filter((item) => item.templateId !== SITE_SETTINGS_ID)
        : prev,
  },
});
