"use client";

import { useEffect, useState } from "react";
import { resendSignInCode } from "@/lib/auth/actions";
import { AUTH_COPY } from "@/lib/members/member-copy";

const COOLDOWN_S = 60;

/**
 * "Send a new code", disabled for a minute after a code is sent. The
 * countdown text updates silently (no live region); only the page's
 * "New code sent" notice is announced (design-spec 6.2).
 */
export function ResendCode({ next, className }: { next: string; className?: string }) {
  const [left, setLeft] = useState(COOLDOWN_S);

  useEffect(() => {
    if (left <= 0) return;
    const timer = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);

  return (
    <form action={resendSignInCode} className={className}>
      <input type="hidden" name="next" value={next} />
      <button type="submit" disabled={left > 0} className="flex min-h-12 w-full cursor-pointer items-center font-semibold text-(--m-primary) hover:underline disabled:cursor-default disabled:text-(--m-text-muted) disabled:no-underline">
        {AUTH_COPY.code.resend}
      </button>
      {left > 0 && <p className="text-small text-(--m-text-muted)">{AUTH_COPY.code.cooldown(left)}</p>}
    </form>
  );
}
