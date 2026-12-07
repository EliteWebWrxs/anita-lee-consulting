import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/content/rich-text";
import { LessonView } from "@/components/members/lesson-view";
import { MemberShell } from "@/components/members/member-shell";
import { ThemeControl } from "@/components/members/theme-control";
import { isDevPreviewEnabled } from "@/lib/dev/preview";
import { SAMPLE_BODY, SAMPLE_DOWNLOADS, SAMPLE_LABEL } from "@/lib/dev/lesson-fixture";
import { readMemberPrefs } from "@/lib/members/prefs-server";
import { NOINDEX } from "@/lib/seo/metadata";

export const metadata: Metadata = { title: `${SAMPLE_LABEL}, development preview`, robots: NOINDEX };
export const dynamic = "force-dynamic";

type Search = { video?: string; done?: string; last?: string; resume?: string };

const PREVIEW_PATH = "/dev/lesson-preview";

/**
 * DEVELOPMENT ONLY. Renders the real LessonView with a placeholder fixture so
 * the lesson page can be reviewed without Supabase, Sanity or Mux keys.
 * 404 in production (`next build` / `next start` and every deployment),
 * noindex, and excluded from the sitemap (/dev is in NOINDEX_PATH_PREFIXES).
 */
export default async function LessonPreviewPage({ searchParams }: { searchParams?: Promise<Search> }) {
  if (!isDevPreviewEnabled()) notFound();

  const query: Search = (await searchParams) ?? {};
  const { theme, textSize } = await readMemberPrefs();
  const video = query.video === "none" ? null : query.video === "unavailable" ? ({ kind: "unavailable" } as const) : ({ kind: "preview" } as const);
  const last = query.last === "1";
  const resume = query.resume === "0" ? 0 : 263;
  const variant = (changes: Partial<Search>) => {
    const params = new URLSearchParams(Object.entries({ ...query, ...changes }).filter((e): e is [string, string] => typeof e[1] === "string"));
    return `${PREVIEW_PATH}?${params.toString()}`;
  };

  return (
    <MemberShell theme={theme} textSize={textSize}>
      <aside aria-label="Preview controls" className="m-4 border-[1.5px] border-dashed border-(--m-border) p-4 text-small lg:mx-0">
        <p className="font-semibold">{SAMPLE_LABEL}: development preview, not a real course.</p>
        <div className="mt-3">
          <ThemeControl initial={theme} legend="Night mode" />
        </div>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          <Link className="underline" href={variant({ video: "poster" })}>Video: poster</Link>
          <Link className="underline" href={variant({ video: "unavailable" })}>Video: unavailable</Link>
          <Link className="underline" href={variant({ video: "none" })}>No video</Link>
          <Link className="underline" href={variant({ resume: query.resume === "0" ? "1" : "0" })}>Toggle resume</Link>
          <Link className="underline" href={variant({ last: last ? "0" : "1" })}>Toggle last lesson</Link>
          <Link className="underline" href={variant({ done: query.done === "1" ? "0" : "1" })}>Toggle already done</Link>
        </p>
      </aside>
      <LessonView
        key={JSON.stringify(query)}
        course={{ title: SAMPLE_LABEL, href: PREVIEW_PATH }}
        position={last ? 12 : 4}
        total={12}
        moduleNumber={2}
        lessonInModule={last ? 4 : 1}
        title={SAMPLE_LABEL}
        durationMinutes={12}
        status={query.done === "1" ? "done" : "in-progress"}
        body={<RichText value={SAMPLE_BODY} />}
        downloads={SAMPLE_DOWNLOADS}
        previous={{ title: "Previous placeholder lesson", href: PREVIEW_PATH }}
        next={last ? null : { title: "Next placeholder lesson", href: PREVIEW_PATH }}
        video={video}
        resumeSeconds={resume}
        target={{ mode: "preview", course: "sample", lesson: "sample" }}
        canUndo
      />
    </MemberShell>
  );
}
