/** Claim tokens are 43-character base64url strings (docs/backend.md 5). */
export function isClaimToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value);
}
