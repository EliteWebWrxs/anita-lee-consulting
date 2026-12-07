import Image from "next/image";
import { ArrowLink } from "@/components/ui/button";
import { withoutArrow, type HomeContent } from "@/lib/home/content";

/** Speaking door (5.1 §7), deep-teal room with compact padding. */
export function SpeakingDoor({ speaking }: { speaking: HomeContent["speaking"] }) {
  return (
    <section data-tone="dark" aria-labelledby="speaking-heading" className="py-16">
      <div className="wrap grid grid-cols-4 gap-x-4 md:grid-cols-8 md:gap-x-6 lg:grid-cols-12 lg:items-center">
        <div className="relative col-span-4 aspect-[4/3] md:col-span-8 lg:col-span-6 lg:aspect-[3/2]">
          <Image
            src="/images/anita-speaking-qa.jpg"
            alt={speaking.imageAlt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[65%_40%] lg:object-center"
          />
        </div>
        <div className="col-span-4 mt-8 md:col-span-8 lg:col-span-5 lg:col-start-8 lg:mt-0">
          <h2 id="speaking-heading" className="text-h2 font-semibold text-paper">
            {speaking.heading}
          </h2>
          <p className="mt-4 max-w-[44ch] text-fog">{speaking.body}</p>
          <div className="mt-4">
            <ArrowLink href={speaking.link.href}>{withoutArrow(speaking.link.label)}</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
