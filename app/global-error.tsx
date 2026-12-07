"use client";

/** Replaces the root layout if it fails. Must render its own html and body. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f5f3f1", color: "#221825", fontFamily: 'system-ui, "Segoe UI", sans-serif', fontSize: "18px", lineHeight: 1.65 }}>
        <title>Something went wrong | Anita Lee Consulting</title>
        <main style={{ maxWidth: "42.5rem", margin: "0 auto", padding: "clamp(3rem, 8vw, 6rem) 1.5rem", overflowWrap: "anywhere" }}>
          <h1 style={{ margin: 0, fontFamily: "Georgia, serif", fontSize: "clamp(2rem, 6vw, 3.5rem)", lineHeight: 1.1 }}>Something went wrong</h1>
          <button type="button" onClick={() => retry()} style={{ marginTop: "2rem", minHeight: "56px", maxWidth: "100%", border: "2px solid #236672", borderRadius: "999px", background: "#236672", color: "#ffffff", padding: "0.75rem 1.625rem", font: "inherit", fontWeight: 600, cursor: "pointer" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
