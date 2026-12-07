import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResourceLanding, type ResourceLandingCopy } from "@/components/content/resource-landing";
import { JsonLd } from "@/components/seo/json-ld";
import { getFreeResource } from "@/lib/content/resources";
import type { FreeResource } from "@/lib/content/types";
import { CHECKLIST } from "@/lib/pages/checklist";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";
import { webPage } from "@/lib/seo/schema";

/** Typed landing copy per resource slug (content files). Other slugs need a Sanity document. */
const COPY: Record<string, ResourceLandingCopy & { seo: { title: string; description: string } }> = {
  [CHECKLIST.slug]: CHECKLIST,
};

/** A resource that only exists in Sanity: its own fields, shared "who made this" and markers for the rest. */
function sanityOnlyCopy(resource: FreeResource): ResourceLandingCopy & { seo: { title: string; description: string } } {
  const title = resource.title ?? "Free resource";
  return {
    ...CHECKLIST,
    slug: resource.slug ?? "",
    eyebrow: "Free",
    heading: title,
    subhead: resource.subheadline ?? "",
    inside: [],
    insideNote: undefined,
    button: resource.buttonLabel ?? CHECKLIST.button,
    body: [],
    coverNeeded: "[NEEDED: cover image in Sanity]",
    seo: { title, description: resource.summary ?? "" },
  };
}

export async function generateMetadata({ params }: PageProps<"/resources/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getFreeResource(slug);
  const copy = COPY[slug];
  if (!resource && !copy) return { title: "Free resource" };
  return pageMetadata({
    title: copy?.seo.title ?? resource?.title ?? "Free resource",
    description: copy?.seo.description ?? resource?.summary,
    path: routes.freeResource(slug),
    seo: resource?.seo,
  });
}

export default async function FreeResourcePage({ params }: PageProps<"/resources/[slug]">) {
  const { slug } = await params;
  const resource = await getFreeResource(slug);
  const copy = COPY[slug] ?? (resource ? sanityOnlyCopy(resource) : null);
  if (!copy) notFound();
  return (
    <>
      <JsonLd nodes={[webPage({ path: routes.freeResource(slug), name: copy.seo.title, description: copy.seo.description })]} />
      <ResourceLanding resource={resource} copy={copy} />
    </>
  );
}
