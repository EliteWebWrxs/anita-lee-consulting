"use server";

import { redirect } from "next/navigation";
import { requireMember } from "@/lib/members/guards";
import { readText } from "@/lib/forms/validate";
import { memberRoutes } from "@/lib/routes";
import { isClaimToken } from "./token";

/** Attaches the order's pending access to the SIGNED-IN member (claim_with_token checks everything again). */
export async function confirmClaim(form: FormData) {
  const token = readText(form, "token", 64);
  if (!isClaimToken(token)) redirect(memberRoutes.dashboard());
  const { supabase } = await requireMember(memberRoutes.claim(token));

  const { error } = await supabase.rpc("claim_with_token", { p_token: token });
  if (error) redirect(`${memberRoutes.claim(token)}?error=claim`);
  redirect(`${memberRoutes.dashboard()}?notice=claimed`);
}
