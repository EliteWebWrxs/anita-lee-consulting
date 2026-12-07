"use client";

import Link from "next/link";

/** Error boundary for all routes below the root layout. No error details are shown to visitors. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="main">
      <h1>Something went wrong</h1>
      <p>Please try again. If it keeps happening, contact us.</p>
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
      <p>
        <Link href="/">Go to the home page</Link>
      </p>
    </main>
  );
}
