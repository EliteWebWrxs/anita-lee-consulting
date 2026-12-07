import Link from "next/link";
import { RingMark } from "@/components/rings/ring-mark";

/**
 * Member top bar (design-spec 6.1): 56 px, sticky, --m-surface on mobile.
 * Dashboard: ring mark + "Anita Lee" (mobile only; the rail has the wordmark).
 * Inner pages: a "← {parent}" back link.
 */
export function MemberTopBar({ back }: { back?: { href: string; label: string } }) {
  if (!back) {
    return (
      <div className="sticky top-0 z-(--z-header) flex min-h-14 items-center gap-2.5 bg-(--m-surface) px-6 py-1 lg:hidden">
        <RingMark size={24} tone="member" />
        <span className="font-serif text-[1.125rem] font-semibold">Anita Lee</span>
      </div>
    );
  }
  return (
    <div className="sticky top-0 z-(--z-header) flex min-h-14 items-center bg-(--m-surface) px-6 py-1 lg:static lg:bg-transparent">
      <Link href={back.href} className="flex min-h-11 items-center font-semibold text-(--m-primary) hover:underline">
        {back.label}
      </Link>
    </div>
  );
}
