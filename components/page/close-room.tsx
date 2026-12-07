import { ContentText } from "@/components/content/needed";
import { isRenderable } from "@/lib/content/needed";

/** Closing deep-teal room: H2, a line, then the page's final actions. */
export function CloseRoom({ id, heading, body, children }: { id: string; heading: string; body?: string; children: React.ReactNode }) {
  return (
    <section data-tone="dark" aria-labelledby={id} className="room">
      <div className="wrap text-center">
        <h2 id={id} className="mx-auto max-w-[24ch] text-h2 font-semibold text-paper">
          {heading}
        </h2>
        {body && isRenderable(body) && (
          <p className="mx-auto mt-4 max-w-[56ch] text-fog">
            <ContentText text={body} />
          </p>
        )}
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:flex-wrap sm:items-center sm:gap-6">{children}</div>
      </div>
    </section>
  );
}
