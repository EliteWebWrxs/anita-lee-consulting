"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { label: string; href: string };

export function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Desktop primary nav (4.1). The current page gets aria-current plus a 6 px
 * brass dot under the label (a mark, not a ring).
 */
export function NavList({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-1 xl:gap-3">
      {items.map((item) => {
        const current = isCurrent(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={current ? "page" : undefined}
              className="relative inline-flex min-h-12 items-center px-2.5 text-ui font-semibold text-fg decoration-[1.5px] underline-offset-[6px] hover:underline"
            >
              {item.label}
              {current && <span aria-hidden="true" className="absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-brass" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
