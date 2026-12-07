import Link from "next/link";
import { ContentText } from "@/components/content/needed";
import { AbcPath } from "@/components/rings/abc-path";
import { AlignRings } from "@/components/rings/align-rings";
import { InView } from "@/components/rings/in-view";
import type { HomeContent } from "@/lib/home/content";

/**
 * "Align. Build. Create." (5.1 §2), paper room. The path list is the real
 * control; the ring repeats it visually and is hidden from assistive tech.
 */
export function PathSection({ path }: { path: HomeContent["path"] }) {
  const labels = { align: "Align", build: "Build", create: "Create" };
  for (const arc of path.arcs) labels[arc.key] = arc.name;

  return (
    <section aria-labelledby="path-heading" className="room overflow-x-clip">
      <AbcPath className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12 lg:items-center">
        <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:row-start-1">
          <h2 id="path-heading" className="text-h2 font-semibold">
            {path.heading}
          </h2>
          <p className="mt-4 max-w-[46ch] text-body">{path.intro}</p>
        </div>

        <InView threshold={0.5} className="col-span-4 mt-10 flex flex-col items-center md:col-span-8 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <div className="w-full max-w-[28rem] px-9 py-6">
            <AlignRings labels={labels} />
          </div>
          <p className="mt-6 max-w-[18ch] text-center serif-italic text-quote text-ink">{path.pullLine}</p>
        </InView>

        <ol className="col-span-4 mt-10 border-t border-line md:col-span-8 lg:col-span-5 lg:row-start-2">
          {path.arcs.map((arc) => (
            <li key={arc.key} data-arc={arc.key} className="border-b border-line py-5">
              <p className="arc-label text-teal">{arc.name}</p>
              <p className="mt-2 max-w-[48ch]">
                <ContentText text={arc.line} />
              </p>
              <p className="mt-1 flex flex-wrap gap-x-2">
                {arc.links.map((link, i) => (
                  <span key={link.href} className="inline-flex items-center">
                    <Link href={link.href} className="inline-flex min-h-12 items-center font-semibold text-teal underline decoration-1 underline-offset-[0.18em] hover:decoration-2">
                      {link.label}
                    </Link>
                    {/* Separator trails the link, so a wrapped line never starts with "·". */}
                    {i < arc.links.length - 1 && (
                      <span aria-hidden="true" className="ml-2 text-ink-muted">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ol>
      </AbcPath>
    </section>
  );
}
