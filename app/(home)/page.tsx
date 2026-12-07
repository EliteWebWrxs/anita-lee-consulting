import type { Metadata } from "next";
import { AboutSection } from "@/components/home/about-section";
import { ChallengeSection } from "@/components/home/challenge-section";
import { ChecklistSignup } from "@/components/home/checklist-signup";
import { HomeHero } from "@/components/home/home-hero";
import { PathSection } from "@/components/home/path-section";
import { JsonLd } from "@/components/seo/json-ld";
import { SpeakingDoor } from "@/components/home/speaking-door";
import { ToolsSection } from "@/components/home/tools-section";
import { getHomePage } from "@/lib/content/pages";
import { resolveHomeContent } from "@/lib/home/content";
import { pageMetadata } from "@/lib/seo/metadata";
import { PERSON_ID, webPage } from "@/lib/seo/schema";

async function loadHome() {
  const page = await getHomePage();
  return { page, content: resolveHomeContent(page?.home) };
}

export async function generateMetadata(): Promise<Metadata> {
  const { page, content } = await loadHome();
  return pageMetadata({
    title: content.seo.title,
    description: content.seo.description,
    path: "/",
    seo: page?.seo,
  });
}

/**
 * Home (docs/design-spec.md 5.1). Content comes from the Sanity home page
 * document when it has `home` sections, otherwise from the approved copy in
 * lib/home/content.ts. §6 (client words) is deliberately not rendered until
 * clinician testimonials with permission exist.
 */
export default async function HomePage() {
  const { content } = await loadHome();
  return (
    <>
      <JsonLd nodes={[webPage({ path: "/", name: content.seo.title, description: content.seo.description }, "WebPage", { mentions: { "@id": PERSON_ID } })]} />
      <HomeHero hero={content.hero} speakerLink={content.speakerLink} />
      <PathSection path={content.path} />
      <ChallengeSection challenge={content.challenge} />
      <ToolsSection tools={content.tools} />
      <AboutSection about={content.about} />
      <SpeakingDoor speaking={content.speaking} />
      <ChecklistSignup signup={content.signup} />
    </>
  );
}
