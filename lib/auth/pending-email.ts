import "server-only";
import { cookies } from "next/headers";
import { isEmail } from "@/lib/forms/validate";

/** The email a code was just sent to. A short, httpOnly cookie, so it never appears in a URL (docs/analytics-plan.md 5). */
export const PENDING_EMAIL_COOKIE = "ali-auth-email";

export async function readPendingEmail(): Promise<string | null> {
  const value = (await cookies()).get(PENDING_EMAIL_COOKIE)?.value;
  return value && isEmail(value) ? value : null;
}

/** "kevin@example.com" → "k•••n@example.com" for display on the code page (design-spec 6.2). */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf("@");
  if (at < 1) return email;
  const local = email.slice(0, at);
  const shown = local.length <= 2 ? `${local[0]}•••` : `${local[0]}•••${local[local.length - 1]}`;
  return `${shown}${email.slice(at)}`;
}
