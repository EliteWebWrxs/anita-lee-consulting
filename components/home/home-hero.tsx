import Link from "next/link";
import { getImageProps } from "next/image";
import { preload } from "react-dom";
import { InView } from "@/components/rings/in-view";
import { MirrorTrace } from "@/components/rings/mirror-trace";
import { buttonClass } from "@/components/ui/button";
import type { HomeContent, HomeLink } from "@/lib/home/content";
import { StageChips } from "./stage-chips";

export const HERO_IMAGE = { src: "/images/anita-desk-mirror.jpg", width: 1920, height: 2560 } as const;
const HERO_SIZES = "(min-width: 1024px) 660px, (min-width: 768px) 560px, 100vw";
export const HERO_PRELOAD_MEDIA = "(min-width: 1024px)";

/**
 * Hero (docs/design-spec.md 5.1 §1), deep-teal room.
 * Mobile and md: text first, then P1 at 4:5 (lazy, not prioritised: the H1 is
 * the LCP). lg+: P1 at native 3:4 on the right, full room height; it is the
 * LCP there, so it gets a preload limited to (min-width: 1024px).
 */
export function HomeHero({ hero, speakerLink }: { hero: HomeContent["hero"]; speakerLink: HomeLink }) {
  const { props: img } = getImageProps({
    ...HERO_IMAGE,
    alt: hero.imageAlt,
    sizes: HERO_SIZES,
    loading: "lazy",
  });
  // Media-scoped preload: React emits <link rel="preload" as="image" imagesrcset imagesizes media fetchpriority>.
  if (img.srcSet) {
    preload(img.src, { as: "image", imageSrcSet: img.srcSet, imageSizes: HERO_SIZES, media: HERO_PRELOAD_MEDIA, fetchPriority: "high" });
  }

  return (
    <section data-tone="dark" aria-labelledby="hero-heading" className="home-hero relative overflow-hidden">
      <div className="wrap relative lg:flex lg:min-h-(--room-h) lg:items-center">
        <div className="hero-text pt-6 lg:py-12">
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 id="hero-heading" className="mt-3 max-w-[12em] text-hero font-medium text-paper">
            {hero.headingLead} <em className="serif-italic">{hero.headingTurn}</em>
          </h1>
          <p className="hero-sub mt-3 max-w-[36ch] text-sub text-fog">{hero.subhead}</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6 lg:mt-8">
            <Link href={hero.primary.href} className={buttonClass({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}>
              {hero.primary.label}
            </Link>
            <Link href={hero.secondary.href} className="inline-flex min-h-12 items-center font-semibold text-aqua underline-offset-[0.18em] hover:underline">
              {hero.secondary.label}
            </Link>
          </div>
          {/* Short screens below 375 px: the speaker strip moves here so the button stays above the cookie banner. */}
          <Link href={speakerLink.href} className="hero-speaker hidden min-h-11 items-center text-small font-semibold text-aqua">
            {speakerLink.label}
          </Link>
          <div className="mt-8 lg:mt-10">
            <StageChips legend={hero.chipsLegend} groupLabel={hero.chipsGroupLabel} chips={hero.chips} />
          </div>
        </div>
      </div>
      <InView
        as="figure"
        threshold={0.3}
        className="hero-photo relative mt-10 aspect-[4/5] md:mx-auto md:max-w-[560px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps output (art-directed preload), still optimised */}
        <img {...img} alt={hero.imageAlt} className="absolute inset-0 size-full object-cover object-[50%_12%] lg:object-[50%_50%]" />
        <MirrorTrace />
      </InView>
    </section>
  );
}
