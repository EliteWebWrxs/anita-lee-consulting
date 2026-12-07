import type { Metadata } from "next";
import Link from "next/link";
import { memberRoutes } from "@/lib/routes";
import { NOINDEX } from "@/lib/seo/metadata";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: { default: "Admin", template: `%s | Admin | ${SITE_NAME}` }, robots: NOINDEX };

export const dynamic = "force-dynamic";

/** Admin shell. Each page and action checks is_admin() itself (lib/members/guards.ts). */
export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header>
        <nav aria-label="Admin">
          <ul>
            <li>
              <Link href={memberRoutes.admin()}>Members</Link>
            </li>
            <li>
              <Link href={memberRoutes.dashboard()}>Member view</Link>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main">{children}</main>
    </>
  );
}
