"use server";

import { redirect } from "next/navigation";
import { readText } from "@/lib/forms/validate";
import { requireMember } from "@/lib/members/guards";
import { memberRoutes } from "@/lib/routes";

/** Members may update only their own display_name (RLS + column grant). */
export async function updateDisplayName(form: FormData) {
  const { supabase, viewer } = await requireMember(memberRoutes.account());
  const name = readText(form, "displayName", 80);
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: name === "" ? null : name })
    .eq("id", viewer.userId);
  redirect(`${memberRoutes.account()}?notice=${error ? "profile-error" : "profile-saved"}`);
}
