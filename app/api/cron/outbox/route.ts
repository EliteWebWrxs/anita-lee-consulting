import { timingSafeEqual } from "node:crypto";
import { readEnv } from "@/lib/integrations/env";
import { errorCode, logIntegration } from "@/lib/integrations/log";
import { processOutbox } from "@/lib/outbox/run";

/**
 * Outbox worker for Vercel Cron (or any scheduler). Vercel sends
 * `Authorization: Bearer <CRON_SECRET>`. 503 if not configured, 401 on a
 * wrong secret. Schedule every 5 minutes on Vercel Pro (see docs/integrations.md).
 */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(header: string | null, secret: string): boolean {
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header ?? "");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: Request): Promise<Response> {
  const secret = readEnv("CRON_SECRET");
  if (!secret || secret.length < 32) return Response.json({ error: "not configured" }, { status: 503 });
  if (!authorized(request.headers.get("authorization"), secret)) return Response.json({ error: "unauthorized" }, { status: 401 });

  try {
    const result = await processOutbox({ limit: 25 });
    if (!result) return Response.json({ error: "not configured" }, { status: 503 });
    logIntegration("outbox", { trigger: "cron", ...result });
    return Response.json(result);
  } catch (error) {
    logIntegration("outbox", { trigger: "cron", outcome: "failed", error: errorCode(error) }, "error");
    return Response.json({ error: "failed" }, { status: 500 });
  }
}
