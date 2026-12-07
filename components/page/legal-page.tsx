import { ContentText } from "@/components/content/needed";
import { RichText } from "@/components/content/rich-text";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import type { Page } from "@/lib/content/types";
import { webPage } from "@/lib/seo/schema";

/**
 * Legal pages (docs/design-spec.md 5.10): breadcrumb, H1, "Last updated",
 * body at 680 px, and a sticky "On this page" list on desktop when there
 * are four or more headed sections. Text comes from the Sanity `page` with
 * the same slug (attorney-supplied); until then `fallback` shows (a
 * [NEEDED] box for privacy, terms and refunds: they must not launch empty).
 */
export function LegalPage({ page, title, path, fallback }: { page: Page | null; title: string; path: string; fallback: string }) {
  const sections = (page?.sections ?? []).filter((s) => s.heading || s.richBody?.length || s.plainBody);
  const headed = sections.filter((s) => s.heading);
  const toc = headed.length >= 4;
  const updated = page?._updatedAt ? new Date(page._updatedAt) : null;

  return (
    <>
      <JsonLd nodes={[webPage({ path, name: title })]} />
      <article className="room">
        <div className={toc ? "wrap lg:max-w-[64rem]" : "wrap lg:max-w-[48rem]"}>
          <Breadcrumbs
            trail={[
              { name: "Home", path: "/" },
              { name: title, path },
            ]}
          />
          <div className={toc ? "mt-6 grid gap-10 lg:grid-cols-12" : "mt-6 grid gap-10"}>
            <header className={toc ? "lg:col-span-8 lg:col-start-5" : undefined}>
              <h1 className="text-h1 font-semibold">{page?.title ?? title}</h1>
              {updated && (
                <p className="mt-3 text-small text-ink-muted">
                  Last updated <time dateTime={updated.toISOString().slice(0, 10)}>{updated.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</time>
                </p>
              )}
            </header>
            {toc && (
              <nav aria-label="On this page" className="lg:col-span-3 lg:row-start-2">
                <div className="lg:sticky lg:top-24">
                  <p className="eyebrow">On this page</p>
                  <ol className="mt-3 flex flex-col">
                    {headed.map((s) => (
                      <li key={s._key}>
                        <a href={`#${s._key}`} className="inline-flex min-h-12 items-center text-small hover:underline">
                          {s.heading}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </nav>
            )}
            <div className={`prose ${toc ? "lg:col-span-8 lg:col-start-5 lg:row-start-2" : ""}`}>
              {sections.length === 0 ? (
                <p>
                  <ContentText text={fallback} />
                </p>
              ) : (
                sections.map((s) => (
                  <section key={s._key} aria-labelledby={s.heading ? s._key : undefined}>
                    {s.heading && (
                      <h2 id={s._key} className="scroll-mt-24">
                        {s.heading}
                      </h2>
                    )}
                    <RichText value={s.richBody} />
                    {s.plainBody && <p>{s.plainBody}</p>}
                  </section>
                ))
              )}
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
