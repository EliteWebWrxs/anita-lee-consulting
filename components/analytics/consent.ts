/**
 * Analytics consent (docs/analytics-plan.md 6): denied by default everywhere.
 * The choice lives in the first-party cookie `alc-consent` (granted|denied).
 * An inline script in the root layout copies it to <html data-consent> before
 * first paint, so the server-rendered banner never flashes for people who
 * already chose.
 */
export const CONSENT_COOKIE = "alc-consent";
export const OPEN_CONSENT_EVENT = "alc:open-consent";

export type ConsentChoice = "granted" | "denied";

export function readConsent(cookieString: string): ConsentChoice | null {
  const match = cookieString.match(/(?:^|;\s*)alc-consent=(granted|denied)(?:;|$)/);
  return (match?.[1] as ConsentChoice | undefined) ?? null;
}

/** Runs in <head> before paint. Kept tiny and dependency-free. */
export const CONSENT_HEAD_SCRIPT = `try{var m=document.cookie.match(/(?:^|; *)alc-consent=(granted|denied)/);if(m)document.documentElement.dataset.consent=m[1]}catch(e){}`;
