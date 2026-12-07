import Link from "next/link";
import { Needed } from "@/components/content/needed";
import { fetchPublic } from "@/lib/content/fetch";
import { FREE_RESOURCES_QUERY } from "@/lib/content/queries";
import type { FreeResourceSummary } from "@/lib/content/types";
import { routes, TOOL_SLUGS } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "Free Resources for Clinician Entrepreneurs", path: routes.resourcesIndex() });

const TOOLS = [
  { slug: TOOL_SLUGS.calculator, title: "MedSpa profit calculator" },
  { slug: TOOL_SLUGS.quiz, title: "Practice ownership readiness quiz" },
];

export default async function ResourcesPage() {
  const resources = (await fetchPublic<FreeResourceSummary[]>(FREE_RESOURCES_QUERY)) ?? [];
  const toolSlugs = new Set<string>(TOOLS.map((tool) => tool.slug));
  const others = resources.filter((resource) => !toolSlugs.has(resource.slug));

  return (
    <article>
      <nav aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li aria-current="page">Resources</li>
        </ol>
      </nav>
      <h1>Free resources</h1>

      <section aria-labelledby="tools">
        <h2 id="tools">Tools</h2>
        <ul>
          {TOOLS.map((tool) => (
            <li key={tool.slug}>
              <Link href={routes.freeResource(tool.slug)}>{tool.title}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="downloads">
        <h2 id="downloads">Guides and checklists</h2>
        {others.length === 0 ? (
          <Needed>free resources in Sanity (e.g. the Clinician to CEO startup checklist)</Needed>
        ) : (
          <ul>
            {others.map((resource) => (
              <li key={resource._id}>
                <Link href={routes.freeResource(resource.slug)}>{resource.title}</Link>
                {resource.summary && <p>{resource.summary}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <p>
        <Link href={routes.blogIndex()}>Read the blog</Link>
      </p>
    </article>
  );
}
