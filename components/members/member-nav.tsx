"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icon";
import { memberRoutes } from "@/lib/routes";

const TABS: { label: string; href: string; icon: IconName; match: (path: string) => boolean }[] = [
  { label: "Today", href: memberRoutes.dashboard(), icon: "today", match: (p) => p === memberRoutes.dashboard() },
  { label: "Courses", href: memberRoutes.courses(), icon: "courses", match: (p) => p.startsWith(memberRoutes.courses()) },
  { label: "Account", href: memberRoutes.account(), icon: "account", match: (p) => p.startsWith(memberRoutes.account()) },
];

/** Lesson routes replace the mobile tab bar with the lesson action bar (6.5). */
export function isLessonPath(pathname: string): boolean {
  return /^\/members\/courses\/[^/]+\/[^/]+\/?$/.test(pathname) || pathname.startsWith("/dev/lesson-preview");
}

/**
 * Member navigation (6.1). Mobile: fixed bottom tab bar, 64 px + safe area,
 * always-visible labels, active tab = colour + 3 px top bar + aria-current.
 * Desktop (lg+): a 240 px left rail with the same items. `footer` holds the
 * rail's bottom slot (sign out).
 */
export function MemberNav({ footer }: { footer?: React.ReactNode }) {
  const pathname = usePathname();
  const lesson = isLessonPath(pathname);

  return (
    <nav
      aria-label="Member"
      className={`member-nav fixed inset-x-0 bottom-0 z-(--z-bottombar) border-t border-(--m-sheet-border) bg-(--m-surface) pb-[env(safe-area-inset-bottom)] shadow-(--m-sheet-shadow) lg:top-0 lg:right-auto lg:flex lg:overflow-y-auto lg:w-60 lg:flex-col lg:border-t-0 lg:border-r lg:border-r-(--m-line) lg:pb-0 lg:shadow-none ${lesson ? "max-lg:hidden" : ""}`}
    >
      <Link href={memberRoutes.dashboard()} className="hidden min-h-18 items-center gap-2.5 px-6 lg:flex">
        <span className="font-serif text-[1.125rem] font-semibold">Anita Lee</span>
        <span className="sr-only">Members home</span>
      </Link>
      <ul className="grid grid-cols-3 lg:mt-2 lg:flex lg:flex-col">
        {TABS.map((tab) => {
          const current = tab.match(pathname) || (tab.href === memberRoutes.courses() && lesson);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={current ? "page" : undefined}
                className={`relative flex min-h-16 flex-col py-2 items-center justify-center gap-1 text-small font-semibold lg:min-h-14 lg:flex-row lg:justify-start lg:gap-3 lg:px-6 ${current ? "text-(--m-primary)" : "text-(--m-text-muted) hover:text-(--m-text)"}`}
              >
                {current && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-[3px] bg-(--m-primary) lg:inset-x-auto lg:inset-y-2 lg:left-0 lg:h-auto lg:w-[3px]" />}
                <Icon name={tab.icon} size={24} />
                <span>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {footer && <div className="mt-auto hidden p-6 lg:block">{footer}</div>}
    </nav>
  );
}
