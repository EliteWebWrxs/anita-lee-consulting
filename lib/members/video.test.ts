import { generateKeyPairSync } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";

const fetchCourses = vi.fn();
vi.mock("@/lib/courses/fetch", () => ({ fetchCourses: (...args: unknown[]) => fetchCourses(...args) }));

const { getSignedPlayback, VideoNotConfiguredError } = await import("./video");

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = Buffer.from(privateKey.export({ type: "pkcs1", format: "pem" }) as string).toString("base64");

afterEach(() => {
  vi.unstubAllEnvs();
  fetchCourses.mockReset();
});

describe("getSignedPlayback", () => {
  it("throws VideoNotConfiguredError (page shows a placeholder) when Mux keys are missing, without reading Sanity", async () => {
    vi.stubEnv("MUX_SIGNING_KEY_ID", "");
    await expect(getSignedPlayback("lesson-1")).rejects.toBeInstanceOf(VideoNotConfiguredError);
    expect(fetchCourses).not.toHaveBeenCalled();
  });

  it("signs video, poster and storyboard tokens bound to the lesson's playback id, expiring after length + 2h", async () => {
    vi.stubEnv("MUX_SIGNING_KEY_ID", "key123");
    vi.stubEnv("MUX_SIGNING_PRIVATE_KEY", pem);
    fetchCourses.mockResolvedValue({ provider: "mux", videoId: "abcDEF1234567890", durationSeconds: 600 });
    const now = new Date("2026-12-06T12:00:00Z");
    const playback = await getSignedPlayback("lesson-1", now);
    expect(fetchCourses).toHaveBeenCalledWith(expect.stringContaining("video{"), { lessonId: "lesson-1" });
    expect(playback.playbackId).toBe("abcDEF1234567890");
    expect(new Set([playback.token, playback.thumbnailToken, playback.storyboardToken]).size).toBe(3);
    expect(playback.expiresAt).toBe(new Date(now.getTime() + (600 + 7200) * 1000).toISOString());
  });

  it("refuses non-Mux or malformed video ids", async () => {
    vi.stubEnv("MUX_SIGNING_KEY_ID", "key123");
    vi.stubEnv("MUX_SIGNING_PRIVATE_KEY", pem);
    fetchCourses.mockResolvedValue({ provider: "vimeo", videoId: "12345", durationSeconds: 10 });
    await expect(getSignedPlayback("lesson-1")).rejects.toBeInstanceOf(VideoNotConfiguredError);
  });
});
