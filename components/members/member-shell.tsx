import type { TextSize, Theme } from "@/lib/members/prefs";
import { MemberNav } from "./member-nav";

/**
 * Member area shell (docs/design-spec.md 6.1): member tokens with the theme
 * from the `alc-theme` cookie (server-rendered, no flash), the tab bar /
 * rail, and a content column (max 720 px on desktop, beside the rail).
 */
export function MemberShell({
  theme,
  textSize,
  navFooter,
  children,
}: {
  theme: Theme;
  textSize: TextSize;
  navFooter?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div data-area="members" data-theme={theme} data-text-size={textSize} className="member-shell">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <MemberNav footer={navFooter} />
      <main id="main" tabIndex={-1} className="pb-[calc(64px+env(safe-area-inset-bottom)+24px)] focus:outline-none lg:pb-0 lg:pl-60">
        <div className="mx-auto w-full max-w-[48rem] lg:px-6">{children}</div>
      </main>
    </div>
  );
}
