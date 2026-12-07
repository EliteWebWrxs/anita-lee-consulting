import type { Metadata } from "next";
import Link from "next/link";
import { CloseRoom } from "@/components/page/close-room";
import { RoomRows } from "@/components/page/room-rows";
import { RevenueDialEmpty } from "@/components/rings/revenue-dial";
import { Seal } from "@/components/rings/seal";
import { SegmentedRing } from "@/components/rings/segmented-ring";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ArrowLink, ButtonLink } from "@/components/ui/button";
import { fetchPublic } from "@/lib/content/fetch";
import { POSTS_QUERY } from "@/lib/content/queries";
import type { PostSummary } from "@/lib/content/types";
import { RESOURCES, type ToolCard } from "@/lib/pages/resources";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";
import { collectionGraph } from "@/lib/seo/schema";

const PATH = routes.resourcesIndex();

export function generateMetadata(): Metadata {
  return pageMetadata({ ...RESOURCES.seo, path: PATH });
}

/** Resources hub (docs/design-spec.md 5.7). The popup is allowed here (4.10). */
export default async function ResourcesPage() {
  const posts = ((await fetchPublic<PostSummary[]>(POSTS_QUERY)) ?? []).slice(0, 3);
  const { hero, tools, blog, close } = RESOURCES;

  return (
    <>
      <JsonLd
        nodes={collectionGraph(
          { path: PATH, name: RESOURCES.seo.title, description: RESOURCES.seo.description },
          tools.map((tool) => ({ name: tool.title, path: tool.cta.href })),
        )}
      />
      <section aria-labelledby="resources-hero" className="room pb-12">
        <div className="wrap lg:max-w-[64rem]">
          <Breadcrumbs className="lg:[&_ol]:justify-center"
            trail={[
              { name: "Home", path: "/" },
              { name: "Resources", path: PATH },
            ]}
          />
          <h1 id="resources-hero" className="mt-6 max-w-[22ch] text-h1 font-semibold lg:mx-auto lg:text-center">
            {hero.heading}
          </h1>
          <p className="mt-5 max-w-[52ch] text-h4 lg:mx-auto lg:text-center">{hero.subhead}</p>
        </div>
      </section>

      <section aria-label="Free tools" className="pb-[var(--section-y)]">
        <div className="wrap lg:max-w-[64rem]">
          <RoomRows
            rows={tools.map((tool) => ({
              key: tool.key,
              title: tool.title,
              href: tool.cta.href,
              lead: <ToolPreview tool={tool} />,
              meta: [tool.format],
              body: [tool.line],
              children: (
                <ButtonLink href={tool.cta.href} variant="secondary">
                  {tool.cta.label}
                </ButtonLink>
              ),
            }))}
          />
        </div>
      </section>

      {/* From the blog: hidden while there are no posts (5.7) */}
      {posts.length > 0 && (
        <section data-tone="mist" aria-labelledby="resources-blog" className="room">
          <div className="wrap lg:max-w-[64rem]">
            <h2 id="resources-blog" className="text-h2 font-semibold lg:text-center">
              {blog.heading}
            </h2>
            <ul className="mt-8 border-t border-line">
              {posts.map((post) => (
                <li key={post._id} className="border-b border-line py-5">
                  <h3 className="text-h4 font-semibold">
                    <Link href={routes.post(post.slug)} className="hover:underline">
                      {post.title}
                    </Link>
                  </h3>
                  {post.excerpt && <p className="mt-1 line-clamp-1 text-ink-muted">{post.excerpt}</p>}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <ArrowLink href={blog.all.href}>{blog.all.label}</ArrowLink>
            </div>
          </div>
        </section>
      )}

      <CloseRoom id="resources-close" heading={close.heading} body={close.body}>
        <ButtonLink href={close.cta.href} size="lg" className="w-full sm:w-auto">
          {close.cta.label}
        </ButtonLink>
      </CloseRoom>
    </>
  );
}

/** 64 px previews instead of numerals: checklist cover (seal until the cover exists), empty dial, quiz ring at 0/11. */
function ToolPreview({ tool }: { tool: ToolCard }) {
  if (tool.key === "calculator") return <RevenueDialEmpty size={64} />;
  if (tool.key === "quiz") return <SegmentedRing n={11} size={64} />;
  return (
    <div className="flex h-16 w-16 items-center justify-center bg-teal-deep" aria-hidden="true">
      <Seal size={48} onDark alt="" />
    </div>
  );
}

