import "server-only";
import { readEnv } from "@/lib/integrations/env";
import { fetchWithRetry } from "@/lib/integrations/http";

/**
 * GA4 Measurement Protocol for server events (purchase, refund). Called only
 * by the outbox worker, after the access change is committed. No personal
 * data: ids from our own metadata, amounts and item ids only.
 */
export type MpEvent = { name: string; params: Record<string, string | number | boolean | MpItem[]> };
export type MpItem = { item_id: string; item_name: string; item_category?: string; price?: number; quantity?: number };

export function measurementProtocolConfig(env: NodeJS.ProcessEnv = process.env) {
  const measurementId = readEnv("NEXT_PUBLIC_GA4_MEASUREMENT_ID", env);
  const apiSecret = readEnv("GA4_API_SECRET", env);
  return measurementId && apiSecret ? { measurementId, apiSecret } : null;
}

export async function sendMeasurementProtocol(
  input: { clientId: string; sessionId?: string | null; events: MpEvent[] },
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  const config = measurementProtocolConfig();
  if (!config) throw new Error("ga4_not_configured");
  const url = new URL("https://www.google-analytics.com/mp/collect");
  url.searchParams.set("measurement_id", config.measurementId);
  url.searchParams.set("api_secret", config.apiSecret);
  const events = input.events.map((event) => ({
    name: event.name,
    params: input.sessionId ? { ...event.params, session_id: input.sessionId } : event.params,
  }));
  const response = await fetchWithRetry(
    url.toString(),
    { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ client_id: input.clientId, events }) },
    { timeoutMs: 5_000, retryDelaysMs: [], fetchImpl },
  );
  if (!response.ok) throw new Error(`ga4_http_${response.status}`);
}
