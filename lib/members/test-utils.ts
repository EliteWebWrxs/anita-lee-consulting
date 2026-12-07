import { vi } from "vitest";
import type { AppSupabaseClient } from "@/lib/supabase/types";

/** Test-only Supabase stand-in: getClaims result plus a scripted RPC. */
export function mockSupabase(options: {
  userId?: string | null;
  claimsError?: boolean;
  isAnonymous?: boolean;
  rpc?: (fn: string, args: Record<string, unknown>) => { data: unknown; error: unknown };
}) {
  const rpc = vi.fn(async (fn: string, args: Record<string, unknown>) =>
    options.rpc ? options.rpc(fn, args) : { data: null, error: { message: "not mocked" } },
  );
  const getClaims = vi.fn(async () => ({
    data: options.userId
      ? { claims: { sub: options.userId, email: "member@example.com", is_anonymous: options.isAnonymous ?? false } }
      : null,
    error: options.claimsError ? { message: "invalid JWT" } : null,
  }));
  const client = { auth: { getClaims }, rpc } as unknown as AppSupabaseClient;
  return { client, rpc, getClaims };
}

/** RPC script for has_course_access: the set of course keys the member may read. */
export function accessRpc(allowed: string[]) {
  return (fn: string, args: Record<string, unknown>) =>
    fn === "has_course_access"
      ? { data: allowed.includes(String(args.p_course_key)), error: null }
      : { data: null, error: { message: `unexpected rpc ${fn}` } };
}
