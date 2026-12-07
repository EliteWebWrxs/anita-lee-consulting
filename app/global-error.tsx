"use client";

/** Replaces the root layout if it fails. Must render its own html and body. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong | Anita Lee Consulting</title>
        <main>
          <h1>Something went wrong</h1>
          <button type="button" onClick={() => retry()}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
