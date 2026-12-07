import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "@/components/forms/signup-form";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ArrowLink } from "@/components/ui/button";
import { fetchPublic } from "@/lib/content/fetch";
import { POSTS_QUERY } from "@/lib/content/queries";
import type { PostSummary } from "@/lib/content/types";
import { BLOG } from "@/lib/pages/blog";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";
import { collectionGraph } from "@/lib/seo/schema";

const PATH = routes.blogIndex();

export function generateMetadata(): Metadata {
  return pageMetadata({ ...BLOG.seo, path: PATH });
}

function formatDate(iso: string | null): string | null {
  return iso ? new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : null;
}

/**
 * Blog index (docs/design-spec.md 4.18): an editorial list, not cards. Empty
 * until posts exist: one line, a signup and the three free tools. Pagination
 * (/blog/page/2) is added with the first ten posts; the lead row gets its
 * 3:2 image once the post summary query returns one.
 */
export default async function BlogIndexPage() {
  const posts = (await fetchPublic<PostSummary[]>(POSTS_QUERY)) ?? [];
  const [first, ...rest] = posts;

  return (
    <>
      <JsonLd nodes={collectionGraph({ path: PATH, name: BLOG.seo.title, description: BLOG.seo.description }, posts.map((p) => ({ name: p.title ?? p.slug, path: routes.post(p.slug) })))} />
      <section className="room">
        <div className="wrap lg:max-w-[64rem]">
          <Breadcrumbs className="lg:[&_ol]:justify-center"
            trail={[
              { name: "Home", path: "/" },
              { name: "Blog", path: PATH },
            ]}
          />
          <p className="eyebrow mt-6 lg:text-center">{BLOG.eyebrow}</p>
          <h1 className="mt-2 max-w-[22ch] text-h1 font-semibold lg:mx-auto lg:text-center">{BLOG.heading}</h1>

          {!first ? (
            <div className="mt-10 grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-h4">{BLOG.empty.line}</p>
                <ul className="mt-8 border-t border-line">
                  {BLOG.empty.tools.map((tool) => (
                    <li key={tool.href} className="border-b border-line">
                      <ArrowLink href={tool.href} className="min-h-12">
                        {tool.label}
                      </ArrowLink>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-5 lg:col-start-8">
                <SignupForm formLocation="inline_page" leadSource="checklist" resourceSlug="clinician-to-ceo-startup-checklist" heading={BLOG.empty.signupHeading} askInterest buttonLabel="Email me the checklist" />
              </div>
            </div>
          ) : (
            <>
              <article className="mt-12 border-t border-line pt-10">
                <div className="max-w-[48rem] lg:mx-auto">
                  <h2 className="text-h2 font-semibold">
                    <Link href={routes.post(first.slug)} className="hover:underline">
                      {first.title}
                    </Link>
                  </h2>
                  {first.excerpt && <p className="mt-3 line-clamp-2">{first.excerpt}</p>}
                  {first.publishedAt && (
                    <p className="mt-3 text-small text-ink-muted">
                      <time dateTime={first.publishedAt}>{formatDate(first.publishedAt)}</time>
                    </p>
                  )}
                  <div className="mt-4">
                    <ArrowLink href={routes.post(first.slug)}>{BLOG.read}</ArrowLink>
                  </div>
                </div>
              </article>
              {rest.length > 0 && (
                <ol className="mt-12 border-t border-line">
                  {rest.map((post) => (
                    <li key={post._id} className="grid gap-2 border-b border-line py-6 sm:grid-cols-[9rem_1fr]">
                      <time dateTime={post.publishedAt ?? undefined} className="text-small text-ink-muted tabular-nums">
                        {formatDate(post.publishedAt)}
                      </time>
                      <div>
                        <h2 className="text-h3 font-semibold">
                          <Link href={routes.post(post.slug)} className="hover:underline">
                            {post.title}
                          </Link>
                        </h2>
                        {post.excerpt && <p className="mt-1 line-clamp-1 text-ink-muted">{post.excerpt}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
