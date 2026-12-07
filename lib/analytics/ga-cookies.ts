/**
 * Reads the GA4 client id and session id from the first-party `_ga` cookies
 * (docs/analytics-plan.md 2.3). Those cookies only exist after the visitor
 * accepted analytics cookies, so no consent = no ids = nothing linked.
 * Both values are random identifiers, not personal data.
 */
export type GaIds = { clientId: string | null; sessionId: string | null };

const CLIENT_ID_PATTERN = /^\d{1,20}\.\d{1,20}$/;
const SESSION_ID_PATTERN = /^\d{1,20}$/;

/** `_ga` = "GA1.1.1234567890.1700000000" -> "1234567890.1700000000". */
export function parseGaClientId(cookie: string | undefined | null): string | null {
  if (!cookie) return null;
  const parts = cookie.split(".");
  if (parts.length < 4) return null;
  const id = parts.slice(-2).join(".");
  return CLIENT_ID_PATTERN.test(id) ? id : null;
}

/**
 * `_ga_<ID>` in either format:
 *   GS1.1.1700000000.5.1.1700000100.0.0.0        -> "1700000000"
 *   GS2.1.s1700000000$o5$g1$t1700000100$j0$l0$h0  -> "1700000000"
 */
export function parseGaSessionId(cookie: string | undefined | null): string | null {
  if (!cookie) return null;
  if (cookie.startsWith("GS2.")) {
    const body = cookie.split(".").slice(2).join(".");
    const field = body.split("$").find((part) => part.startsWith("s"));
    const id = field?.slice(1) ?? "";
    return SESSION_ID_PATTERN.test(id) ? id : null;
  }
  const id = cookie.split(".")[2] ?? "";
  return SESSION_ID_PATTERN.test(id) ? id : null;
}

/** Name of the session cookie for a measurement id ("G-ABC123" -> "_ga_ABC123"). */
export function gaSessionCookieName(measurementId: string | null | undefined): string | null {
  const id = measurementId?.trim().replace(/^G-/, "");
  return id && /^[A-Z0-9]+$/.test(id) ? `_ga_${id}` : null;
}

export function readGaIds(getCookie: (name: string) => string | undefined, measurementId: string | null | undefined): GaIds {
  const sessionCookie = gaSessionCookieName(measurementId);
  return {
    clientId: parseGaClientId(getCookie("_ga")),
    sessionId: sessionCookie ? parseGaSessionId(getCookie(sessionCookie)) : null,
  };
}
