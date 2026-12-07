import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResourceLanding } from "@/components/content/resource-landing";
import { getFreeResource } from "@/lib/content/resources";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({ params }: PageProps<"/resources/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getFreeResource(slug);
  if (!resource) return { title: "Free resource" };
  return pageMetadata({
    title: resource.title ?? "Free resource",
    description: resource.summary,
    path: routes.freeResource(slug),
    seo: resource.seo,
  });
}

export default async function FreeResourcePage({ params }: PageProps<"/resources/[slug]">) {
  const { slug } = await params;
  const resource = await getFreeResource(slug);
  if (!resource) notFound();
  return <ResourceLanding resource={resource} fallbackTitle="Free resource" />;
}
