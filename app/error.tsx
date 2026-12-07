"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Error boundary below the root layout (docs/design-spec.md 4.19; copy: docs/content/pages/404.md). No error details shown. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="main" className="room">
      <div className="wrap max-w-[560px]">
        <h1 className="text-h1 font-semibold">Something went wrong on our side.</h1>
        <p className="mt-5">
          Please try again in a minute. If it keeps happening, email{" "}
          <a href="mailto:info@anitaleeconsulting.com" className="inline-link">
            info@anitaleeconsulting.com
          </a>
          .
        </p>
        <div className="mt-8 flex flex-col items-start gap-4">
          <Button size="lg" onClick={() => retry()}>
            Try again
          </Button>
          <Link href="/" className="inline-link">
            Go to the home page
          </Link>
        </div>
      </div>
    </main>
  );
}
