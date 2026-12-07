import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { readMemberPrefs } from "@/lib/members/prefs-server";
import { FORBIDDEN_COPY } from "@/lib/members/member-copy";
import { getSessionState } from "@/lib/members/access";
import { memberRoutes } from "@/lib/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "No access", robots: { index: false, follow: false } };

/** 403 for signed-in members without access to a course (design-spec 4.19): member tokens, content copy. */
export default async function Forbidden() {
  const [{ theme, textSize }, session] = await Promise.all([readMemberPrefs(), createSupabaseServerClient().then(getSessionState)]);
  const email = session.status === "signed-in" ? session.viewer.email : null;

  return (
    <div data-area="members" data-theme={theme} data-text-size={textSize} className="min-h-dvh">
      <main id="main" className="mx-auto w-full max-w-[560px] px-6 py-16">
        <h1 className="font-serif text-[1.75rem] leading-tight font-semibold">{FORBIDDEN_COPY.title}</h1>
        <p className="mt-4 break-words">
          {email ? (
            <>
              {FORBIDDEN_COPY.signedInAs}
              <strong>{email}</strong>
              {FORBIDDEN_COPY.body}
            </>
          ) : (
            FORBIDDEN_COPY.bodyNoEmail
          )}
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <ButtonLink href={memberRoutes.dashboard()} size="lg" className="w-full">
            {FORBIDDEN_COPY.courses}
          </ButtonLink>
          <ButtonLink href={memberRoutes.otherEmail()} variant="secondary" size="lg" className="w-full">
            {FORBIDDEN_COPY.linkOther}
          </ButtonLink>
          <Link href="/contact" className="flex min-h-12 items-center justify-center font-semibold text-(--m-primary) hover:underline">
            {FORBIDDEN_COPY.contact}
          </Link>
        </div>
      </main>
    </div>
  );
}
