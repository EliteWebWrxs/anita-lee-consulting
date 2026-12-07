import type { Metadata } from "next";
import { ResourceLanding } from "@/components/content/resource-landing";
import { ReadinessQuiz } from "@/components/tools/readiness-quiz";
import { getFreeResource } from "@/lib/content/resources";
import { routes, TOOL_SLUGS } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

const SLUG = TOOL_SLUGS.quiz;

export async function generateMetadata(): Promise<Metadata> {
  const resource = await getFreeResource(SLUG);
  return pageMetadata({
    title: "Practice Ownership Readiness Quiz: Free Self-Check",
    description: "A free self-reflection quiz for clinicians thinking about owning a practice. Not legal or career advice.",
    path: routes.freeResource(SLUG),
    seo: resource?.seo,
  });
}

export default async function QuizPage() {
  const resource = await getFreeResource(SLUG);
  return (
    <ResourceLanding resource={resource} fallbackTitle="Are you ready to own a practice?">
      <section aria-labelledby="quiz">
        <h2 id="quiz">Quiz</h2>
        <ReadinessQuiz />
      </section>
    </ResourceLanding>
  );
}
