import { ContentText } from "@/components/content/needed";
import { ArrowLink } from "@/components/ui/button";
import { hasText, isRenderable } from "@/lib/content/needed";

export type Faq = { question: string; answer: string; link?: { label: string; href: string } };

/** Q&As that render in this mode: production drops answers that are only [NEEDED]. */
export function visibleFaqs(faqs: Faq[]): Faq[] {
  return faqs.filter((faq) => isRenderable(faq.question) && (isRenderable(faq.answer) || Boolean(faq.link && hasText(faq.answer))));
}

/**
 * FAQ (docs/design-spec.md 4.9): <details>/<summary> rows, no JS. Plus icon
 * turns to × when open (no rotation under reduced motion). All start closed.
 * FAQPage schema is the page's job (lib/seo/schema.ts faqGraph).
 */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  const items = visibleFaqs(faqs);
  if (items.length === 0) return null;
  return (
    <div className="border-t border-line">
      {items.map((faq) => (
        <details key={faq.question} className="group border-b border-line">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-sans text-h4 font-semibold group-open:text-teal [&::-webkit-details-marker]:hidden">
            <span>
              <ContentText text={faq.question} />
            </span>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" className="transition-transform duration-200 ease-standard group-open:rotate-45 motion-reduce:transition-none shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </summary>
          <div className="max-w-[66ch] pb-6 pt-1">
            <p>
              <ContentText text={faq.answer} />
            </p>
            {faq.link && (
              <p className="mt-3">
                <ArrowLink href={faq.link.href}>{faq.link.label}</ArrowLink>
              </p>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
