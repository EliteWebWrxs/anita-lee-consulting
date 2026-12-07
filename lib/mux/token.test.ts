import { generateKeyPairSync } from "node:crypto";
import { decodeProtectedHeader, jwtVerify } from "jose";
import { describe, expect, it } from "vitest";
import { muxSigningConfig, signMuxToken } from "./token";

describe("Mux signed playback token", () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const base64Pem = Buffer.from(privateKey.export({ type: "pkcs1", format: "pem" }) as string).toString("base64");

  it("reads the base64 PEM signing key from env and signs RS256 with the Mux claims", async () => {
    const config = muxSigningConfig({
      MUX_SIGNING_KEY_ID: "key123",
      MUX_SIGNING_PRIVATE_KEY: base64Pem,
      MUX_PLAYBACK_RESTRICTION_ID: "restrict1",
    } as unknown as NodeJS.ProcessEnv);
    expect(config).not.toBeNull();
    const expiresAt = new Date(Date.now() + 3_600_000);
    const token = await signMuxToken(config!, { playbackId: "abcDEF1234567890", audience: "v", expiresAt });

    expect(decodeProtectedHeader(token)).toMatchObject({ alg: "RS256", kid: "key123" });
    const { payload } = await jwtVerify(token, publicKey, { audience: "v", subject: "abcDEF1234567890" });
    expect(payload).toMatchObject({ kid: "key123", playback_restriction_id: "restrict1", exp: Math.floor(expiresAt.getTime() / 1000) });
  });

  it("is not configured without keys or with a broken key", () => {
    expect(muxSigningConfig({} as NodeJS.ProcessEnv)).toBeNull();
    expect(muxSigningConfig({ MUX_SIGNING_KEY_ID: "k", MUX_SIGNING_PRIVATE_KEY: "bm90IGEga2V5" } as unknown as NodeJS.ProcessEnv)).toBeNull();
  });
});
