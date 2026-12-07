/**
 * Reads a server-side integration setting. Missing values and the
 * placeholders from .env.example ("replace…", "sk_test_replace", "your-…")
 * return null, and every caller treats null as "not configured": the feature
 * fails closed (503 / "not connected yet") instead of calling the provider.
 *
 * Never log the returned value.
 */
const PLACEHOLDER_PATTERN = /replace|placeholder|your-|changeme/i;

export function readEnv(name: string, env: NodeJS.ProcessEnv = process.env): string | null {
  const value = env[name]?.trim();
  if (!value || PLACEHOLDER_PATTERN.test(value)) return null;
  return value;
}

/** True when every named setting is present (not a placeholder). */
export function hasEnv(names: readonly string[], env: NodeJS.ProcessEnv = process.env): boolean {
  return names.every((name) => readEnv(name, env) !== null);
}
