/** Response for preview routes when Sanity env vars or tokens are missing. */
export async function previewNotConfigured(): Promise<Response> {
  return new Response("Preview is not configured: Sanity project id or read token is missing.", {
    status: 503,
  });
}
