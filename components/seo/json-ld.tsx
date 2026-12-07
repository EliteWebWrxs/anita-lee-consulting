import { serializeJsonLd, type JsonLdNode } from "@/lib/seo/schema";

/** Server-rendered JSON-LD (docs/seo-plan.md 4). Renders nothing for an empty graph. */
export function JsonLd({ nodes }: { nodes: JsonLdNode[] }) {
  if (nodes.length === 0) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(nodes) }} />;
}
