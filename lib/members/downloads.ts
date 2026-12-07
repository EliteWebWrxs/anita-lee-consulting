import type { AppSupabaseClient } from "@/lib/supabase/types";
import type { MemberDownloadFile } from "@/lib/courses/types";
import { checkAnyCourseAccess, getSessionState } from "./access";
import { isArrayKey, isPublishedSanityId } from "./ids";

/**
 * Paid lesson downloads (docs/sanity.md, option A). The handler:
 * 1. checks the member's session and has_course_access for a course that
 *    contains the lesson,
 * 2. only then reads the file's CDN URL from the private dataset,
 * 3. streams the file from the server. The CDN URL never reaches the browser.
 *
 * Dependencies are injected so the access rules can be unit-tested.
 */

export type DownloadDeps = {
  getSupabase: () => Promise<AppSupabaseClient | null>;
  findCourseKeysForLesson: (lessonId: string) => Promise<string[] | null>;
  getDownloadFile: (lessonId: string, downloadKey: string) => Promise<MemberDownloadFile | null>;
  fetchFile: (url: string) => Promise<Response>;
};

const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
} as const;

function deny(status: 400 | 401 | 403 | 404 | 502 | 503, message: string): Response {
  return new Response(message, { status, headers: { ...PRIVATE_HEADERS, "Content-Type": "text/plain; charset=utf-8" } });
}

/** ASCII-safe file name for Content-Disposition. */
export function downloadFileName(title: string | null, extension: string | null): string {
  const base =
    (title ?? "download")
      .normalize("NFKD")
      .replace(/[^A-Za-z0-9 ._-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 80) || "download";
  const ext = extension && /^[A-Za-z0-9]{1,8}$/.test(extension) ? `.${extension.toLowerCase()}` : "";
  return base.toLowerCase().endsWith(ext) ? base : `${base}${ext}`;
}

const SANITY_FILE_URL = /^https:\/\/cdn\.sanity\.io\/files\//;

export async function handleDownload(
  params: { lesson: string; asset: string },
  deps: DownloadDeps,
): Promise<Response> {
  const { lesson: lessonId, asset: downloadKey } = params;
  if (!isPublishedSanityId(lessonId) || !isArrayKey(downloadKey)) return deny(404, "Not found");

  const supabase = await deps.getSupabase();
  if (!supabase) return deny(503, "Member access is not configured");

  const session = await getSessionState(supabase);
  if (session.status !== "signed-in") return deny(401, "Sign in required");

  const courseKeys = await deps.findCourseKeysForLesson(lessonId);
  if (courseKeys === null) return deny(503, "Courses are not configured");

  const access = await checkAnyCourseAccess(supabase, courseKeys);
  if (access.status !== "granted") return deny(access.status === "signed-out" ? 401 : 403, "You don't have access to this file");

  // Access confirmed. Only now read the private file reference.
  const file = await deps.getDownloadFile(lessonId, downloadKey);
  if (!file?.url || !SANITY_FILE_URL.test(file.url)) return deny(404, "Not found");

  const upstream = await deps.fetchFile(file.url);
  if (!upstream.ok || !upstream.body) return deny(502, "The file could not be fetched. Please try again.");

  const headers = new Headers(PRIVATE_HEADERS);
  headers.set("Content-Type", file.mimeType || "application/octet-stream");
  headers.set("Content-Disposition", `attachment; filename="${downloadFileName(file.title, file.extension)}"`);
  const length = upstream.headers.get("content-length");
  if (length) headers.set("Content-Length", length);

  return new Response(upstream.body, { status: 200, headers });
}
