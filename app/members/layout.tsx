import type { Metadata } from "next";
import { MemberShell } from "@/components/members/member-shell";
import { buttonClass } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { readMemberPrefs } from "@/lib/members/prefs-server";
import { NOINDEX } from "@/lib/seo/metadata";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: { default: "Members", template: `%s | ${SITE_NAME}` }, robots: NOINDEX };

// Per-member pages: always rendered per request, never cached or prerendered.
export const dynamic = "force-dynamic";

/**
 * Member area shell. It does NOT check the session: layouts don't re-run on
 * navigation, so every page checks with lib/members/guards.ts.
 */
export default async function MembersLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { theme, textSize } = await readMemberPrefs();
  return (
    <MemberShell
      theme={theme}
      textSize={textSize}
      navFooter={
        <form action={signOut}>
          <button type="submit" className={buttonClass({ variant: "secondary", className: "w-full" })}>
            Sign out
          </button>
        </form>
      }
    >
      {children}
    </MemberShell>
  );
}
