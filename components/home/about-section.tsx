import Image from "next/image";
import { ContentText } from "@/components/content/needed";
import { ArrowLink } from "@/components/ui/button";
import { isRenderable } from "@/lib/content/needed";
import { withoutArrow, type HomeContent } from "@/lib/home/content";

/**
 * "Meet Anita Lee" (5.1 §5), paper room. P2 shoulder crop with the brass
 * ring passing behind the shoulder (decorative). The pull line is shown once,
 * in §2 (spec note; content-writer to confirm).
 */
export function AboutSection({ about }: { about: HomeContent["about"] }) {
  return (
    <section aria-labelledby="about-heading" className="room overflow-x-clip">
      <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12 lg:items-center">
        <div className="relative col-span-4 md:col-span-6 lg:col-span-5">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100" className="absolute top-[30%] -right-[22%] w-[64%] overflow-visible">
            <circle cx="50" cy="50" r="49" fill="none" stroke="var(--color-brass)" strokeWidth="1.5px" vectorEffect="non-scaling-stroke" />
          </svg>
          <Image
            src="/images/anita-red-dress-office-4x5.jpg"
            alt={about.imageAlt}
            width={942}
            height={1178}
            sizes="(min-width: 1024px) 40vw, (min-width: 768px) 75vw, 100vw"
            className="relative block h-auto w-full"
          />
        </div>
        <div className="col-span-4 mt-10 md:col-span-8 lg:col-span-6 lg:col-start-7 lg:mt-0">
          <h2 id="about-heading" className="text-h2 font-semibold">
            {about.heading}
          </h2>
          <p className="mt-4 max-w-[52ch]">{about.body}</p>
          <blockquote className="mt-8">
            <p className="max-w-[24ch] serif-italic text-quote text-ink">“{about.quote}”</p>
          </blockquote>
          {isRenderable(about.credentials) && (
            <div className="mt-6 max-w-[52ch]">
              <ContentText text={about.credentials} />
            </div>
          )}
          <div className="mt-6">
            <ArrowLink href={about.link.href}>{withoutArrow(about.link.label)}</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
