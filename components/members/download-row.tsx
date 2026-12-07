"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { track } from "@/lib/analytics/events";
import { LESSON_COPY } from "@/lib/members/lesson-copy";

export type LessonDownload = {
  key: string;
  name: string;
  /** e.g. "PDF" */
  type: string | null;
  /** e.g. "240 KB" */
  size: string | null;
  /** null in the preview (no file behind it). */
  href: string | null;
  /** Preview only: show a failure state without a request. */
  demoState?: "failed" | "denied";
};

function fileNameFrom(disposition: string | null, fallback: string): string {
  const match = disposition?.match(/filename="?([^";]+)"?/i);
  return match?.[1] ?? fallback;
}

/**
 * One download row (6.5): 72 px, the whole row is the link, with a 48 px
 * download control named "Download {file name}". The file is fetched first so
 * a failure or lost access shows the right message under the row instead of
 * an error page. analytics: file_download on success.
 */
export function DownloadRow({ download, lessonId }: { download: LessonDownload; lessonId?: string }) {
  const [problem, setProblem] = useState<"failed" | "denied" | null>(download.demoState ?? null);
  const [busy, setBusy] = useState(false);
  const metaId = useId();
  const errorId = useId();

  const start = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (busy) return;
    if (!download.href || !navigator.onLine) {
      setProblem(download.href ? "failed" : (download.demoState ?? "failed"));
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      const response = await fetch(download.href, { credentials: "same-origin" });
      if (response.status === 401 || response.status === 403) return setProblem("denied");
      if (!response.ok) return setProblem("failed");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = fileNameFrom(response.headers.get("Content-Disposition"), download.name);
      link.click();
      if (lessonId) track("file_download", { lesson_id: lessonId, file_type: (download.type ?? "file").toLowerCase() });
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setProblem("failed");
    } finally {
      setBusy(false);
    }
  };

  const meta = [download.type, download.size].filter(Boolean).join(" · ");

  return (
    <li className="border-b border-(--m-line)">
      <a
        href={download.href ?? "#"}
        onClick={start}
        aria-label={`Download ${download.name}`}
        aria-describedby={[meta ? metaId : null, problem ? errorId : null].filter(Boolean).join(" ") || undefined}
        aria-busy={busy || undefined}
        className="group flex min-h-18 items-center gap-4 py-3"
      >
        <Icon name="file" size={24} className="text-(--m-text-muted)" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-(--m-text)">{download.name}</span>
          {meta && (
            <span id={metaId} className="block text-small text-(--m-text-muted)">
              {meta}
            </span>
          )}
        </span>
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full border-[1.5px] border-(--m-primary) text-(--m-primary) group-hover:bg-(--tone-tint)">
          <Icon name="download" size={20} />
        </span>
      </a>
      {problem && (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 pb-3 text-small font-semibold text-(--m-error)">
          <Icon name="error" size={16} className="mt-0.5" />
          {problem === "denied" ? LESSON_COPY.downloadDenied : LESSON_COPY.downloadFailed}
        </p>
      )}
    </li>
  );
}
