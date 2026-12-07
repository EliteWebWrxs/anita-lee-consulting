/**
 * Structured integration log line. Pass ids and outcomes only: never email
 * addresses, names, message text, tokens, keys or request bodies.
 */
export type LogFields = Record<string, string | number | boolean | null | undefined>;

export function logIntegration(scope: string, fields: LogFields, level: "info" | "warn" | "error" = "info"): void {
  const line = JSON.stringify({ scope, ...fields });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
}

/** Short, PII-free description of an unknown error for logs and error_code columns. */
export function errorCode(error: unknown): string {
  if (error && typeof error === "object") {
    const e = error as { code?: unknown; type?: unknown; name?: unknown; status?: unknown };
    const parts = [e.name, e.type, e.code, e.status].filter((p) => typeof p === "string" || typeof p === "number");
    if (parts.length > 0) return parts.join(":").slice(0, 200);
  }
  return "unknown_error";
}
