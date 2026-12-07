import type { Section } from "@/lib/content/types";
import { CmsLink } from "./cms-link";
import { Needed } from "./needed";
import { RichText } from "./rich-text";
import { SanityImage } from "./sanity-image";

/**
 * Renders page sections as plain semantic HTML. Structure only: the visual
 * treatment of each section type comes with the approved design direction.
 * The first hero heading is the page H1; every other section heading is H2.
 */
export function Sections({ sections, fallbackTitle }: { sections: Section[] | null | undefined; fallbackTitle: string }) {
  const list = sections ?? [];
  const hasHeroHeading = list[0]?._type === "heroSection" && Boolean(list[0].heading);

  return (
    <>
      {!hasHeroHeading && <h1>{fallbackTitle}</h1>}
      {list.length === 0 && <Needed>page content for “{fallbackTitle}” in Sanity</Needed>}
      {list.map((section, index) => (
        <SectionBlock key={section._key} section={section} isPageHeading={index === 0 && hasHeroHeading} />
      ))}
    </>
  );
}

function SectionBlock({ section, isPageHeading }: { section: Section; isPageHeading: boolean }) {
  const Heading = isPageHeading ? "h1" : "h2";
  const headingId = section.heading ? `section-${section._key}` : undefined;

  return (
    <section aria-labelledby={headingId}>
      {section.eyebrow && <p>{section.eyebrow}</p>}
      {section.heading && <Heading id={headingId}>{section.heading}</Heading>}
      {section.subheading && <p>{section.subheading}</p>}
      {section.intro && <p>{section.intro}</p>}
      <SanityImage image={section.image} priority={isPageHeading} />
      <RichText value={section.richBody} />
      {section.plainBody && <p>{section.plainBody}</p>}

      {section.items && section.items.length > 0 && (
        <ul>
          {section.items.map((item) => (
            <li key={item._key}>
              {item.title && <h3>{item.title}</h3>}
              {item.text && <p>{item.text}</p>}
            </li>
          ))}
        </ul>
      )}

      {section.faqs && section.faqs.length > 0 && (
        <dl>
          {section.faqs.map((faq) => (
            <div key={faq._id}>
              <dt>{faq.question}</dt>
              <dd>
                <RichText value={faq.answer} />
              </dd>
            </div>
          ))}
        </dl>
      )}

      {section.testimonials && section.testimonials.length > 0 && (
        <ul>
          {section.testimonials.map((t) => (
            <li key={t._id}>
              <figure>
                <blockquote>
                  <p>{t.quote}</p>
                </blockquote>
                <figcaption>
                  {t.personName}
                  {t.personRole ? `, ${t.personRole}` : ""}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}

      {[...(section.caseStudies ?? []), ...(section.topics ?? [])].length > 0 && (
        <ul>
          {[...(section.caseStudies ?? []), ...(section.topics ?? [])].map((entry) => (
            <li key={entry._id}>
              <h3>{entry.title}</h3>
              {entry.summary && <p>{entry.summary}</p>}
            </li>
          ))}
        </ul>
      )}

      {section.actions && section.actions.length > 0 && (
        <p>
          {section.actions.map((action, i) => (
            <span key={`${action.href}-${i}`}>
              {i > 0 && " "}
              <CmsLink link={action} />
            </span>
          ))}
        </p>
      )}
    </section>
  );
}
