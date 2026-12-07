import type { Metadata } from "next";
import Link from "next/link";
import { memberRoutes } from "@/lib/routes";
import { NOINDEX } from "@/lib/seo/metadata";
import { SITE_NAME } from "@/lib/site";
import { readMemberPrefs } from "@/lib/members/prefs-server";

export const metadata: Metadata = { title: { default: "Admin", template: `%s | Admin | ${SITE_NAME}` }, robots: NOINDEX };

export const dynamic = "force-dynamic";

/** Admin shell. Each page and action checks is_admin() itself (lib/members/guards.ts). */
export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { theme, textSize } = await readMemberPrefs();
  return (
    <div data-area="members" data-theme={theme} data-text-size={textSize}>
      <a href="#main" className="skip-link">Skip to main content</a>
      <header className="border-b border-rule bg-surface">
        <nav aria-label="Admin" className="wrap max-w-[70rem]">
          <ul className="flex min-h-18 flex-wrap items-center gap-x-6 py-2 text-ui font-semibold">
            <li>
              <Link href={memberRoutes.admin()} className="inline-flex min-h-12 items-center text-link hover:underline">Members</Link>
            </li>
            <li>
              <Link href={memberRoutes.dashboard()} className="inline-flex min-h-12 items-center text-link hover:underline">Member view</Link>
            </li>
            <li className="ml-auto"><Link href="/" className="inline-flex min-h-12 items-center text-link hover:underline">Back to site</Link></li>
          </ul>
        </nav>
      </header>
      <main id="main" tabIndex={-1} className="wrap max-w-[70rem] py-8 focus:outline-none md:py-12">{children}</main>
    </div>
  );
}
