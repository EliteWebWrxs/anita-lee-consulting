"use client";

import Link from "next/link";
import { useRef } from "react";
import { Icon } from "@/components/ui/icon";
import { buttonClass } from "@/components/ui/button";
import { NAV_COPY } from "@/lib/content/microcopy";
import type { NavItem } from "./nav-list";

/**
 * Mobile menu (4.1): a native <dialog> opened with showModal(), full screen,
 * deep teal. Escape closes; focus returns to the Menu button.
 */
export function HeaderMenu({
  items,
  speakerLink,
  signInHref,
}: {
  items: NavItem[];
  speakerLink: NavItem;
  signInHref: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  const close = () => {
    dialog.current?.close();
  };

  return (
    <>
      <button
        ref={opener}
        type="button"
        className="inline-flex min-h-12 min-w-12 items-center justify-center gap-2 px-1 text-ui font-semibold text-fg"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Icon name="menu" size={24} />
        <span>{NAV_COPY.menuOpen}</span>
      </button>
      <dialog
        ref={dialog}
        data-tone="dark"
        aria-label={NAV_COPY.menuOpen}
        className="header-menu m-0 h-dvh max-h-none w-screen max-w-none p-0 backdrop:bg-teal-deep/60"
        onClose={() => opener.current?.focus()}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) close();
        }}
      >
        <div className="wrap flex min-h-full flex-col pb-10">
          <div className="flex h-14 items-center justify-end">
            <button
              type="button"
              className="inline-flex size-12 items-center justify-center text-fg"
              aria-label={NAV_COPY.menuClose}
              onClick={close}
              autoFocus
            >
              <Icon name="close" size={24} />
            </button>
          </div>
          <nav aria-label="Main">
            <ul>
              {items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="flex min-h-14 items-center font-serif text-h3 font-semibold text-fg hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <hr className="my-6 border-rule" />
          <Link href="/book" className={buttonClass({ variant: "primary", size: "lg", className: "w-full" })}>
            {NAV_COPY.bookCall}
          </Link>
          <Link href={speakerLink.href} className="mt-4 flex min-h-12 items-center text-ui font-semibold text-link">
            {speakerLink.label}
          </Link>
          <Link href={signInHref} className="flex min-h-12 items-center text-ui font-semibold text-link">
            {NAV_COPY.memberSignIn}
          </Link>
        </div>
      </dialog>
    </>
  );
}
