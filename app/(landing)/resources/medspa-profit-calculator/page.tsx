import type { Metadata } from "next";
import { ResourceLanding } from "@/components/content/resource-landing";
import { MedspaCalculator } from "@/components/tools/medspa-calculator";
import { getFreeResource } from "@/lib/content/resources";
import { routes, TOOL_SLUGS } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

const SLUG = TOOL_SLUGS.calculator;

export async function generateMetadata(): Promise<Metadata> {
  const resource = await getFreeResource(SLUG);
  return pageMetadata({
    title: "MedSpa Profit Calculator: Free Tool for Clinician Owners",
    description: "Free medspa profit calculator. Estimates only; not financial advice.",
    path: routes.freeResource(SLUG),
    seo: resource?.seo,
  });
}

export default async function CalculatorPage() {
  const resource = await getFreeResource(SLUG);
  return (
    <ResourceLanding resource={resource} fallbackTitle="MedSpa profit calculator">
      <section aria-labelledby="calculator">
        <h2 id="calculator">Calculator</h2>
        <p>Results are estimates based only on the numbers you enter.</p>
        <MedspaCalculator />
      </section>
    </ResourceLanding>
  );
}
