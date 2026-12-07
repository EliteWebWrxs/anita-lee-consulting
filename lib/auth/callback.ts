import "server-only";
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { memberRoutes } from "@/lib/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeNextPath } from "./redirect";

const OTP_TYPES: readonly EmailOtpType[] = ["email", "recovery", "invite", "magiclink", "signup", "email_change"];

/**
 * Finishes an email link (magic link, invite, confirmation, recovery):
 * either a PKCE `code` (/auth/callback) or a `token_hash` (/auth/confirm,
 * for email templates that link straight to the site). Then attaches any
 * pending purchases for the confirmed email and redirects to a safe `next`.
 */
export async function completeEmailLink(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const type = url.searchParams.get("type");
  const fallback = type === "recovery" ? memberRoutes.resetPasswordUpdate() : memberRoutes.dashboard();
  const next = safeNextPath(url.searchParams.get("next"), fallback);
  const failure = NextResponse.redirect(new URL(`${memberRoutes.signIn(next)}&error=link`, url.origin));

  const supabase = await createSupabaseServerClient();
  if (!supabase) return failure;

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");

  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type && (OTP_TYPES as readonly string[]).includes(type)) {
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType })).error;
  }
  if (!ok) return failure;

  await supabase.rpc("claim_pending_entitlements");
  return NextResponse.redirect(new URL(next, url.origin));
}
