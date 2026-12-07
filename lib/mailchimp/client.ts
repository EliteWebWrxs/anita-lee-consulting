import "server-only";
import { createHash } from "node:crypto";
import { readEnv } from "@/lib/integrations/env";
import { fetchWithRetry } from "@/lib/integrations/http";
import type { TagUpdate } from "./tags";

/**
 * Mailchimp Marketing API v3 over fetch (the official SDK was last published
 * in 2022). Server only. API keys are account-wide, so create a dedicated key.
 * Rate limit: 10 simultaneous connections per account. We make one request
 * at a time, retry 429/5xx briefly, and leave longer retries to the outbox.
 */
export type MailchimpConfig = { apiKey: string; serverPrefix: string; audienceId: string };

export function mailchimpConfig(env: NodeJS.ProcessEnv = process.env): MailchimpConfig | null {
  const apiKey = readEnv("MAILCHIMP_API_KEY", env);
  const serverPrefix = readEnv("MAILCHIMP_SERVER_PREFIX", env);
  const audienceId = readEnv("MAILCHIMP_AUDIENCE_ID", env);
  if (!apiKey || !serverPrefix || !audienceId || !/^[a-z]{2,4}\d{1,3}$/.test(serverPrefix)) return null;
  return { apiKey, serverPrefix, audienceId };
}

/** Mailchimp's member id: MD5 of the lowercased email. */
export function subscriberHash(email: string): string {
  return createHash("md5").update(email.trim().toLowerCase()).digest("hex");
}

export type MemberStatus = "subscribed" | "unsubscribed" | "cleaned" | "pending" | "transactional" | "archived";

export class MailchimpError extends Error {
  constructor(
    public readonly status: number,
    public readonly title: string,
  ) {
    super(`Mailchimp ${status}: ${title}`);
    this.name = "MailchimpError";
  }
}

export type MailchimpApi = {
  getMember(email: string): Promise<{ status: MemberStatus } | null>;
  putMember(email: string, body: Record<string, unknown>): Promise<{ status: MemberStatus }>;
  updateTags(email: string, tags: TagUpdate[]): Promise<void>;
};

export function createMailchimpApi(config: MailchimpConfig, fetchImpl: typeof fetch = fetch): MailchimpApi {
  const base = `https://${config.serverPrefix}.api.mailchimp.com/3.0/lists/${encodeURIComponent(config.audienceId)}/members`;
  const headers = {
    authorization: `Basic ${Buffer.from(`website:${config.apiKey}`).toString("base64")}`,
    "content-type": "application/json",
  };
  // All three calls are safe to repeat (GET, PUT upsert by hash, tag set), so they may retry.
  const call = (url: string, init: RequestInit) =>
    fetchWithRetry(url, { ...init, headers }, { timeoutMs: 8_000, retryDelaysMs: [500, 1_500], fetchImpl });

  async function fail(response: Response): Promise<never> {
    let title = "error";
    try {
      const body = (await response.json()) as { title?: unknown };
      if (typeof body.title === "string") title = body.title.slice(0, 100);
    } catch {
      // keep the generic title
    }
    throw new MailchimpError(response.status, title);
  }

  return {
    async getMember(email) {
      const response = await call(`${base}/${subscriberHash(email)}?fields=status`, { method: "GET" });
      if (response.status === 404) return null;
      if (!response.ok) return fail(response);
      return (await response.json()) as { status: MemberStatus };
    },
    async putMember(email, body) {
      const response = await call(`${base}/${subscriberHash(email)}`, { method: "PUT", body: JSON.stringify(body) });
      if (!response.ok) return fail(response);
      return (await response.json()) as { status: MemberStatus };
    },
    async updateTags(email, tags) {
      if (tags.length === 0) return;
      const response = await call(`${base}/${subscriberHash(email)}/tags`, { method: "POST", body: JSON.stringify({ tags }) });
      if (!response.ok) return fail(response);
    },
  };
}
