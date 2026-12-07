import type { Metadata } from "next";
import { Sections } from "@/components/content/sections";
import { getHomePage } from "@/lib/content/pages";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getHomePage();
  return pageMetadata({
    title: "Anita Lee Consulting: Help for Clinicians Who Want to Own a Business",
    path: "/",
    seo: page?.seo,
  });
}

export default async function HomePage() {
  const page = await getHomePage();
  return (
    <article>
      <Sections sections={page?.sections} fallbackTitle="Anita Lee Consulting" />
      {!page && <p>Align, Build, Create.</p>}
    </article>
  );
}
