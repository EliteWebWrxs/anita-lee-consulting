/**
 * Sanity configuration read from environment variables.
 *
 * NEXT_PUBLIC_ values must be read with literal `process.env.NAME` access so
 * Next.js can inline them into the browser bundle (Studio runs client-side).
 *
 * Missing values fall back to placeholders so type check, lint, tests and
 * build all run without real keys. Code that would hit the network must check
 * `sanityEnv.isConfigured` first.
 */

export const DEFAULT_API_VERSION = "2026-12-01";
export const PLACEHOLDER_PROJECT_ID = "placeholder";

export interface SanityEnvInput {
  projectId?: string;
  dataset?: string;
  coursesDataset?: string;
  apiVersion?: string;
}

export interface SanityEnv {
  projectId: string;
  dataset: string;
  coursesDataset: string;
  apiVersion: string;
  isConfigured: boolean;
}

const PROJECT_ID_PATTERN = /^[a-z0-9-]+$/;

export function readSanityEnv(input: SanityEnvInput): SanityEnv {
  const projectId = input.projectId?.trim() ?? "";
  const isConfigured =
    projectId !== "" &&
    projectId !== PLACEHOLDER_PROJECT_ID &&
    projectId !== "your-project-id" &&
    PROJECT_ID_PATTERN.test(projectId);

  return {
    projectId: isConfigured ? projectId : PLACEHOLDER_PROJECT_ID,
    dataset: input.dataset?.trim() || "production",
    coursesDataset: input.coursesDataset?.trim() || "courses",
    apiVersion: input.apiVersion?.trim() || DEFAULT_API_VERSION,
    isConfigured,
  };
}

export const sanityEnv = readSanityEnv({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  coursesDataset: process.env.NEXT_PUBLIC_SANITY_COURSES_DATASET,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION,
});
