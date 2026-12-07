"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionState } from "@/lib/members/access";
import { isEmail, normalizeEmail, readText } from "@/lib/forms/validate";
import { memberRoutes } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PENDING_EMAIL_COOKIE, readPendingEmail } from "./pending-email";
import { safeNextPath } from "./redirect";

/**
 * Member auth server actions. Email OTP (6-digit code) is primary, password
 * secondary (docs/design-directions.md). The pending email lives in a short,
 * httpOnly cookie so it never appears in a URL (docs/analytics-plan.md 5).
 * Errors redirect with a code that the page maps to plain language.
 */

const CODE_PATTERN = /^\d{6}$/;

function withQuery(path: string, query: Record<string, string>): string {
  const [base = path, existing] = path.split("?");
  const params = new URLSearchParams(existing);
  for (const [key, value] of Object.entries(query)) params.set(key, value);
  return `${base}?${params.toString()}`;
}

async function setPendingEmail(email: string) {
  (await cookies()).set(PENDING_EMAIL_COOKIE, email, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 15 * 60,
  });
}

function isRateLimited(error: { status?: number; code?: string } | null): boolean {
  return error?.status === 429 || error?.code === "over_email_send_rate_limit" || error?.code === "over_request_rate_limit";
}

/** Backstop for pending purchases on this confirmed email (docs/backend.md 5). Errors never block sign-in. */
async function claimPending() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;
  await supabase.rpc("claim_pending_entitlements");
}

export async function requestSignInCode(form: FormData) {
  const next = safeNextPath(readText(form, "next", 512));
  const email = normalizeEmail(readText(form, "email", 254));
  if (!isEmail(email)) redirect(withQuery(memberRoutes.signIn(next), { error: "email" }));
  await sendSignInCode(email, next, "sent");
}

/** "Send a new code" on the code page: resends to the pending email without asking again. */
export async function resendSignInCode(form: FormData) {
  const next = safeNextPath(readText(form, "next", 512));
  const email = await readPendingEmail();
  if (!email) redirect(withQuery(memberRoutes.signIn(next), { error: "no-email" }));
  await sendSignInCode(email, next, "resent");
}

async function sendSignInCode(email: string, next: string, notice: "sent" | "resent") {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect(withQuery(memberRoutes.signIn(next), { error: "not-configured" }));

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      // Buyers who never accepted their invite can still sign in with the purchase email;
      // pending access is attached when the email is confirmed.
      shouldCreateUser: true,
      emailRedirectTo: `${SITE_URL}${memberRoutes.authCallback()}?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) {
    const target = notice === "resent" ? memberRoutes.signInCode(next) : memberRoutes.signIn(next);
    redirect(withQuery(target, { error: isRateLimited(error) ? "rate-limit" : "send" }));
  }

  await setPendingEmail(email);
  redirect(withQuery(memberRoutes.signInCode(next), { notice }));
}

export async function verifySignInCode(form: FormData) {
  const next = safeNextPath(readText(form, "next", 512));
  const token = readText(form, "code", 12).replace(/\s/g, "");
  const email = await readPendingEmail();
  if (!email) redirect(withQuery(memberRoutes.signIn(next), { error: "no-email" }));
  if (!CODE_PATTERN.test(token)) redirect(withQuery(memberRoutes.signInCode(next), { error: "code-format" }));

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect(withQuery(memberRoutes.signIn(next), { error: "not-configured" }));

  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) redirect(withQuery(memberRoutes.signInCode(next), { error: isRateLimited(error) ? "rate-limit" : "code" }));

  (await cookies()).delete(PENDING_EMAIL_COOKIE);
  await claimPending();
  redirect(next);
}

export async function signInWithPassword(form: FormData) {
  const next = safeNextPath(readText(form, "next", 512));
  const email = normalizeEmail(readText(form, "email", 254));
  const password = readText(form, "password", 200);
  if (!isEmail(email) || !password) redirect(withQuery(memberRoutes.signInPassword(next), { error: "password" }));

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect(withQuery(memberRoutes.signInPassword(next), { error: "not-configured" }));

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(withQuery(memberRoutes.signInPassword(next), { error: isRateLimited(error) ? "rate-limit" : "password" }));

  await claimPending();
  redirect(next);
}

export async function requestPasswordReset(form: FormData) {
  const email = normalizeEmail(readText(form, "email", 254));
  if (!isEmail(email)) redirect(withQuery(memberRoutes.resetPassword(), { error: "email" }));

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect(withQuery(memberRoutes.resetPassword(), { error: "not-configured" }));

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${SITE_URL}${memberRoutes.authCallback()}?next=${encodeURIComponent(memberRoutes.resetPasswordUpdate())}`,
  });
  // Same answer whether or not the account exists, except for rate limits.
  if (isRateLimited(error)) redirect(withQuery(memberRoutes.resetPassword(), { error: "rate-limit" }));

  await setPendingEmail(email);
  redirect(withQuery(memberRoutes.resetPassword(), { notice: "sent" }));
}

export async function verifyResetCode(form: FormData) {
  const token = readText(form, "code", 12).replace(/\s/g, "");
  const email = await readPendingEmail();
  if (!email) redirect(withQuery(memberRoutes.resetPassword(), { error: "no-email" }));
  if (!CODE_PATTERN.test(token)) redirect(withQuery(memberRoutes.resetPassword(), { notice: "sent", error: "code-format" }));

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect(withQuery(memberRoutes.resetPassword(), { error: "not-configured" }));

  const { error } = await supabase.auth.verifyOtp({ email, token, type: "recovery" });
  if (error) redirect(withQuery(memberRoutes.resetPassword(), { notice: "sent", error: "code" }));

  (await cookies()).delete(PENDING_EMAIL_COOKIE);
  redirect(memberRoutes.resetPasswordUpdate());
}

/** Matches supabase/config.jsonc: at least 10 characters with letters and digits. */
export async function updatePassword(form: FormData) {
  const password = readText(form, "password", 200);
  const confirm = readText(form, "confirm", 200);
  const target = memberRoutes.resetPasswordUpdate();
  if (password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    redirect(withQuery(target, { error: "password-rules" }));
  }
  if (password !== confirm) redirect(withQuery(target, { error: "password-match" }));

  const supabase = await createSupabaseServerClient();
  const session = await getSessionState(supabase);
  if (session.status !== "signed-in" || !supabase) redirect(memberRoutes.signIn(target));

  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect(withQuery(target, { error: "password-update" }));
  redirect(withQuery(memberRoutes.account(), { notice: "password-updated" }));
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect(withQuery(memberRoutes.signIn(), { notice: "signed-out" }));
}
