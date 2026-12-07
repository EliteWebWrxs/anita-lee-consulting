/** Plain-language auth messages, keyed by the `?error=` / `?notice=` codes the auth actions redirect with. */
export const AUTH_ERRORS: Record<string, string> = {
  email: "Enter an email address like name@example.com.",
  send: "We couldn't send the email. Please wait a minute and try again.",
  "rate-limit": "Too many attempts. Please wait a few minutes and try again.",
  code: "That code didn't work. It may have expired. We can send a new one.",
  "code-format": "Enter the 6-digit code from the email.",
  "no-email": "Start again by entering your email address.",
  password: "That email and password don't match. Try again or use a code instead.",
  "password-rules": "Use at least 10 characters with both letters and numbers.",
  "password-match": "The two passwords don't match.",
  "password-update": "We couldn't update your password. Please try again.",
  link: "That link has expired or was already used. Request a new one below.",
  "not-configured": "Member sign-in isn't set up yet.",
};

export const AUTH_NOTICES: Record<string, string> = {
  sent: "If an account can use that address, we've emailed a 6-digit code.",
  "signed-out": "You're signed out.",
  "password-updated": "Your password has been updated.",
};

export function authMessage(table: Record<string, string>, code: unknown): string | null {
  return typeof code === "string" && Object.hasOwn(table, code) ? (table[code] ?? null) : null;
}
