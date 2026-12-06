"use client";

/**
 * Embedded Sanity Studio at /studio with two workspaces:
 * - Website (/studio/website): PUBLIC marketing dataset.
 * - Courses (/studio/courses): PRIVATE dataset for paid course content.
 * See docs/sanity.md for why they are split.
 */
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { sanityEnv } from "./sanity/env";
import { coursesResolve, websiteResolve } from "./sanity/presentation/resolve";
import { coursesSchemaTypes, websiteSchemaTypes } from "./sanity/schemaTypes";
import { SITE_SETTINGS_ID } from "./sanity/schemaTypes/documents/siteSettings";
import { coursesStructure, websiteStructure } from "./sanity/structure";
import { STUDIO_PATHS } from "./sanity/studio-paths";

const SINGLETON_TYPES = new Set(["siteSettings"]);
const SINGLETON_ACTIONS = new Set(["publish", "discardChanges", "restore"]);

const shared = {
  projectId: sanityEnv.projectId,
  apiVersion: sanityEnv.apiVersion,
};

export default defineConfig([
  {
    name: "website",
    title: "Website",
    basePath: STUDIO_PATHS.website,
    projectId: shared.projectId,
    dataset: sanityEnv.dataset,
    plugins: [
      structureTool({ structure: websiteStructure }),
      presentationTool({
        resolve: websiteResolve,
        previewUrl: { previewMode: { enable: "/api/draft-mode/enable" } },
      }),
      visionTool({ defaultApiVersion: shared.apiVersion }),
    ],
    schema: {
      types: websiteSchemaTypes,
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
  },
  {
    name: "courses",
    title: "Courses",
    basePath: STUDIO_PATHS.courses,
    projectId: shared.projectId,
    dataset: sanityEnv.coursesDataset,
    plugins: [
      structureTool({ structure: coursesStructure }),
      presentationTool({
        resolve: coursesResolve,
        previewUrl: { previewMode: { enable: "/api/draft-mode/enable-courses" } },
      }),
      visionTool({ defaultApiVersion: shared.apiVersion }),
    ],
    schema: { types: coursesSchemaTypes },
  },
]);
