/**
 * page_location for GA (docs/analytics-plan.md 9.2): the query string is
 * dropped except utm_* parameters, and dropped entirely on auth, reset,
 * claim and purchase-success routes. Claim tokens in the path are masked.
 */
const NO_QUERY = [/^\/auth\//, /^\/sign-in/, /^\/reset-password/, /^\/claim\//, /^\/thanks\/purchase/];
const NO_TRACKING = [/^\/studio/, /^\/dev\//, /^\/api\//];

export function shouldTrackPath(pathname: string): boolean {
  return !NO_TRACKING.some((re) => re.test(pathname));
}

export function pageLocation(origin: string, pathname: string, search: string): string {
  const path = pathname.replace(/^\/claim\/[^/]+/, "/claim/[token]");
  if (NO_QUERY.some((re) => re.test(pathname))) return `${origin}${path}`;
  const kept = new URLSearchParams();
  for (const [key, value] of new URLSearchParams(search)) if (key.startsWith("utm_")) kept.append(key, value);
  const query = kept.toString();
  return `${origin}${path}${query ? `?${query}` : ""}`;
}
