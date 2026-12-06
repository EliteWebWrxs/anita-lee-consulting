import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";
import { DisableDraftMode } from "@/components/disable-draft-mode";
import { sanityEnv } from "@/sanity/env";
import { SanityLive } from "@/sanity/lib/live";

/**
 * Layout for all public site routes. Adds Sanity live updates, and Visual
 * Editing overlays when draft mode is on. Kept out of /studio.
 */
export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { isEnabled: isDraftMode } = await draftMode();

  return (
    <>
      {children}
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
