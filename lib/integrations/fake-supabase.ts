import { vi } from "vitest";
import type { AppSupabaseClient } from "@/lib/supabase/types";

/**
 * Test-only Supabase stand-in for the service-role client: scripted RPCs,
 * a chainable query builder that records each call, and auth.admin.
 * Never talks to a network.
 */
export type QueryCall = {
  table: string;
  op: "select" | "update" | "upsert" | "insert" | "delete";
  values?: unknown;
  options?: unknown;
  filters: [string, string, unknown][];
  single: boolean;
};

type Result = { data: unknown; error: { message?: string; code?: string } | null };

export function fakeSupabase(script: {
  rpc?: (fn: string, args: Record<string, unknown>) => Result;
  query?: (call: QueryCall) => Result;
  generateLink?: (params: { type: string; email: string }) => Result;
} = {}) {
  const calls: QueryCall[] = [];
  const rpc = vi.fn(async (fn: string, args: Record<string, unknown> = {}) =>
    script.rpc ? script.rpc(fn, args) : { data: null, error: { message: `unexpected rpc ${fn}` } },
  );

  const from = vi.fn((table: string) => {
    const call: QueryCall = { table, op: "select", filters: [], single: false };
    let started = false;
    const builder: Record<string, unknown> = {};
    const filter = (kind: string) => (column: string, value: unknown) => {
      call.filters.push([kind, column, value]);
      return builder;
    };
    Object.assign(builder, {
      select: () => {
        if (!started) call.op = "select";
        started = true;
        return builder;
      },
      update: (values: unknown) => {
        call.op = "update";
        call.values = values;
        started = true;
        return builder;
      },
      upsert: (values: unknown, options: unknown) => {
        call.op = "upsert";
        call.values = values;
        call.options = options;
        started = true;
        return builder;
      },
      insert: (values: unknown) => {
        call.op = "insert";
        call.values = values;
        started = true;
        return builder;
      },
      eq: filter("eq"),
      lte: filter("lte"),
      like: filter("like"),
      is: filter("is"),
      order: () => builder,
      limit: () => builder,
      maybeSingle: () => {
        call.single = true;
        return builder;
      },
      then: (resolve: (r: Result) => unknown, reject: (e: unknown) => unknown) => {
        calls.push(call);
        try {
          return Promise.resolve(script.query ? script.query(call) : { data: null, error: null }).then(resolve, reject);
        } catch (error) {
          return Promise.reject(error).then(resolve, reject);
        }
      },
    });
    return builder;
  });

  const generateLink = vi.fn(async (params: { type: string; email: string }) =>
    script.generateLink ? script.generateLink(params) : { data: null, error: { message: "not mocked" } },
  );

  const client = { rpc, from, auth: { admin: { generateLink } } } as unknown as AppSupabaseClient;
  return { client, rpc, from, calls, generateLink };
}

/** First recorded filter value for a column. */
export function filterValue(call: QueryCall, column: string): unknown {
  return call.filters.find(([, c]) => c === column)?.[2];
}
