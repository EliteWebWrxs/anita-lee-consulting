import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";
import { DisableDraftMode } from "@/components/disable-draft-mode";
import { sanityEnv } from "@/sanity/env";
import { SanityLive } from "@/sanity/lib/live";

/** Sanity live updates, plus Visual Editing overlays when draft mode is on. Public routes only. */
export async function LivePreview() {
  const { isEnabled: isDraftMode } = await draftMode();
  return (
    <>
      {sanityEnv.isConfigured && <SanityLive />}
      {isDraftMode && (
        <>
          <VisualEditing />
          <DisableDraftMode />
        </>
      )}
    </>
  );
}
