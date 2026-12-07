/** Plain-language auth messages (docs/content/members/member-area.md), keyed by the `?error=` / `?notice=` codes the auth actions redirect with. */
export const AUTH_ERRORS: Record<string, string> = {
  email: "Enter an email address like name@example.com.",
  send: "We couldn't send the email. Please wait a minute and try again.",
  "rate-limit": "Too many tries. Wait a few minutes, then ask for a new code.",
  code: "That code didn't match. Check the latest email and try again.",
  "code-format": "Enter all 6 digits.",
  "no-email": "Start again by entering your email address.",
  password: "That email and password don't match. Try again, or sign in with a code.",
  "password-rules": "That password is too short. Use at least 10 characters with letters and numbers.",
  "password-match": "Passwords don't match.",
  "password-update": "We couldn't update your password. Please try again.",
  link: "This link has expired. Ask for a new one.",
  "not-configured": "Member sign-in isn't set up yet.",
};

export const AUTH_NOTICES: Record<string, string> = {
  sent: "We'll send a code if that email has an account. Not getting one? Use the email you paid with, or contact us.",
  resent: "New code sent. Use the latest one.",
  "signed-out": "You're signed out.",
  "password-updated": "Password saved. You're signed in.",
};

export function authMessage(table: Record<string, string>, code: unknown): string | null {
  return typeof code === "string" && Object.hasOwn(table, code) ? (table[code] ?? null) : null;
}
