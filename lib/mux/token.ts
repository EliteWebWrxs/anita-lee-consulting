import { createPrivateKey, type KeyObject } from "node:crypto";
import { SignJWT } from "jose";
import { readEnv } from "@/lib/integrations/env";

/**
 * Mux signed playback tokens (https://www.mux.com/docs/guides/secure-video-playback):
 * RS256 JWT, `sub` = signed playback id, `aud` = v (video) | t (thumbnail) |
 * s (storyboard), `exp` > now + video length, `kid` = signing key id,
 * optional `playback_restriction_id` (referrer allow-list).
 * The signing key is the base64-encoded PEM from Mux (server only).
 */
export type MuxAudience = "v" | "t" | "s";

export type MuxSigningConfig = { keyId: string; privateKey: KeyObject; restrictionId: string | null };

export function muxSigningConfig(env: NodeJS.ProcessEnv = process.env): MuxSigningConfig | null {
  const keyId = readEnv("MUX_SIGNING_KEY_ID", env);
  const encoded = readEnv("MUX_SIGNING_PRIVATE_KEY", env);
  if (!keyId || !encoded) return null;
  try {
    const pem = encoded.includes("BEGIN") ? encoded : Buffer.from(encoded, "base64").toString("utf8");
    return { keyId, privateKey: createPrivateKey(pem), restrictionId: readEnv("MUX_PLAYBACK_RESTRICTION_ID", env) };
  } catch {
    return null;
  }
}

const PLAYBACK_ID_PATTERN = /^[A-Za-z0-9]{10,100}$/;

export function isMuxPlaybackId(value: unknown): value is string {
  return typeof value === "string" && PLAYBACK_ID_PATTERN.test(value);
}

export async function signMuxToken(
  config: MuxSigningConfig,
  input: { playbackId: string; audience: MuxAudience; expiresAt: Date },
): Promise<string> {
  const claims: Record<string, string> = { kid: config.keyId };
  if (config.restrictionId) claims.playback_restriction_id = config.restrictionId;
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "RS256", kid: config.keyId, typ: "JWT" })
    .setSubject(input.playbackId)
    .setAudience(input.audience)
    .setExpirationTime(Math.floor(input.expiresAt.getTime() / 1000))
    .sign(config.privateKey);
}
