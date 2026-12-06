"use client";

import { useIsPresentationTool } from "next-sanity/hooks";

/** Lets editors leave draft mode when previewing outside the Presentation tool. */
export function DisableDraftMode() {
  const isPresentationTool = useIsPresentationTool();
  if (isPresentationTool !== false) return null;

  return (
    <p>
      You are viewing draft content. <a href="/api/draft-mode/disable">Exit preview</a>
    </p>
  );
}
