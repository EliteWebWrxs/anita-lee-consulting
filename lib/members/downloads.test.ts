import { describe, expect, it, vi } from "vitest";
import type { MemberDownloadFile } from "@/lib/courses/types";
import { downloadFileName, handleDownload, type DownloadDeps } from "./downloads";
import { accessRpc, mockSupabase } from "./test-utils";

const USER = "8b5c3f1e-2a4d-4c6b-9e8f-1a2b3c4d5e6f";
const PARAMS = { lesson: "lesson-pricing-basics", asset: "a1b2c3d4" };
const FILE: MemberDownloadFile = {
  title: "Pricing worksheet",
  url: "https://cdn.sanity.io/files/proj/courses/abc123.pdf",
  mimeType: "application/pdf",
  extension: "pdf",
};

function deps(options: { userId: string | null; allowed?: string[]; configured?: boolean }) {
  const supabase = mockSupabase({ userId: options.userId, rpc: accessRpc(options.allowed ?? []) });
  const getDownloadFile = vi.fn(async () => FILE);
  const fetchFile = vi.fn(async () => new Response("%PDF-1.7 test", { status: 200, headers: { "content-length": "13" } }));
  const value: DownloadDeps = {
    getSupabase: async () => (options.configured === false ? null : supabase.client),
    findCourseKeysForLesson: async () => ["course-practice-launch"],
    getDownloadFile,
    fetchFile,
  };
  return { value, getDownloadFile, fetchFile };
}

describe("downloads route", () => {
  it("refuses signed-out requests with 401 and never reads the file", async () => {
    const d = deps({ userId: null, allowed: ["course-practice-launch"] });
    const res = await handleDownload(PARAMS, d.value);
    expect(res.status).toBe(401);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(d.getDownloadFile).not.toHaveBeenCalled();
    expect(d.fetchFile).not.toHaveBeenCalled();
  });

  it("refuses members without access (incl. refunded) with 403 and never reads the file", async () => {
    const d = deps({ userId: USER, allowed: [] });
    const res = await handleDownload(PARAMS, d.value);
    expect(res.status).toBe(403);
    expect(await res.text()).not.toContain("cdn.sanity.io");
    expect(d.getDownloadFile).not.toHaveBeenCalled();
    expect(d.fetchFile).not.toHaveBeenCalled();
  });

  it("refuses when Supabase is not configured", async () => {
    const d = deps({ userId: USER, allowed: ["course-practice-launch"], configured: false });
    expect((await handleDownload(PARAMS, d.value)).status).toBe(503);
    expect(d.getDownloadFile).not.toHaveBeenCalled();
  });

  it("rejects malformed ids before any lookup", async () => {
    const d = deps({ userId: USER, allowed: ["course-practice-launch"] });
    expect((await handleDownload({ lesson: "drafts.lesson-x", asset: "a1" }, d.value)).status).toBe(404);
    expect((await handleDownload({ lesson: "lesson-x", asset: "../../x" }, d.value)).status).toBe(404);
    expect(d.getDownloadFile).not.toHaveBeenCalled();
  });

  it("streams the file to a member with access, as a private attachment, without exposing the CDN URL", async () => {
    const d = deps({ userId: USER, allowed: ["course-practice-launch"] });
    const res = await handleDownload(PARAMS, d.value);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-disposition")).toBe('attachment; filename="Pricing-worksheet.pdf"');
    expect(res.headers.get("cache-control")).toBe("private, no-store, max-age=0");
    expect(res.headers.get("content-type")).toBe("application/pdf");
    expect(res.headers.get("location")).toBeNull();
    expect(await res.text()).toBe("%PDF-1.7 test");
  });

  it("refuses to fetch anything that isn't a Sanity file URL", async () => {
    const d = deps({ userId: USER, allowed: ["course-practice-launch"] });
    d.getDownloadFile.mockResolvedValueOnce({ ...FILE, url: "https://evil.example/x.pdf" });
    expect((await handleDownload(PARAMS, d.value)).status).toBe(404);
    expect(d.fetchFile).not.toHaveBeenCalled();
  });
});

describe("downloadFileName", () => {
  it("makes a safe ASCII name with the extension", () => {
    expect(downloadFileName('Week 1: "Pricing" é', "pdf")).toBe("Week-1-Pricing-e.pdf");
    expect(downloadFileName(null, null)).toBe("download");
    expect(downloadFileName("notes.pdf", "pdf")).toBe("notes.pdf");
  });
});
