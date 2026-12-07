import { fetchCourses } from "@/lib/courses/fetch";
import { MEMBER_DOWNLOAD_FILE_QUERY, PUBLIC_COURSE_KEYS_FOR_LESSON_QUERY } from "@/lib/courses/queries";
import type { MemberDownloadFile } from "@/lib/courses/types";
import { handleDownload } from "@/lib/members/downloads";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Streams a paid lesson file after the member's access check. See lib/members/downloads.ts. */
export async function GET(_request: Request, ctx: RouteContext<"/api/members/downloads/[lesson]/[asset]">) {
  const params = await ctx.params;
  // analytics: `file_download` fires client-side on click (docs/analytics-plan.md).
  return handleDownload(params, {
    getSupabase: createSupabaseServerClient,
    findCourseKeysForLesson: (lessonId) => fetchCourses<string[]>(PUBLIC_COURSE_KEYS_FOR_LESSON_QUERY, { lessonId }),
    getDownloadFile: (lessonId, downloadKey) =>
      fetchCourses<MemberDownloadFile>(MEMBER_DOWNLOAD_FILE_QUERY, { lessonId, downloadKey }),
    fetchFile: (url) => fetch(url, { cache: "no-store" }),
  });
}
