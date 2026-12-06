/** Embedded Studio mount point and per-workspace base paths. */
export const STUDIO_BASE_PATH = "/studio";

export const STUDIO_PATHS = {
  website: `${STUDIO_BASE_PATH}/website`,
  courses: `${STUDIO_BASE_PATH}/courses`,
} as const;
