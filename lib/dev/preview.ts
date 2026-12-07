/** Development-only review routes (/dev/*). Never available in a production build or deployment. */
export function isDevPreviewEnabled(): boolean {
  return process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";
}
