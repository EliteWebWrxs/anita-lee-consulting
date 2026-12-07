export type Testimonial = { quote: string; attribution: string };

/**
 * Testimonials (docs/design-spec.md 4.8): verbatim, figure/blockquote, brass
 * hanging quote mark, no stars, no avatars, no carousel, no Review schema.
 * Only the three approved WordPress quotes, only on About and Speaking.
 */
export function TestimonialList({ items, className }: { items: Testimonial[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <div className={`flex flex-col gap-10 ${className ?? ""}`}>
      {items.map((item) => {
        // Quotes shown together share one size; the smaller size wins if any is long.
        const long = items.some((i) => i.quote.length > 160);
        return (
          <figure key={item.attribution} className="relative lg:pl-12">
            <span aria-hidden="true" className="block font-serif text-[4rem] leading-[0.6] text-brass lg:absolute lg:top-2 lg:left-0">
              “
            </span>
            <blockquote className="mt-2 lg:mt-0">
              <p className={`serif-italic text-ink ${long ? "max-w-[56ch] text-h4" : "max-w-[30ch] text-quote"}`}>{item.quote}</p>
            </blockquote>
            <figcaption className="mt-4 text-small font-semibold text-ink-muted">{item.attribution}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}
