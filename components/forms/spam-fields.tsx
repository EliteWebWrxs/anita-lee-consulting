"use client";

import { useState } from "react";

/** Honeypot + start time for lib/forms/spam.ts. Hidden from people and screen readers. */
export function SpamFields() {
  const [startedAt] = useState(() => String(Date.now()));
  return (
    <>
      <input type="hidden" name="startedAt" value={startedAt} />
      <p hidden aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
    </>
  );
}
