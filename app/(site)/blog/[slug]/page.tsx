import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { RichText } from "@/components/content/rich-text";
import { SanityImage } from "@/components/content/sanity-image";
import { SignupForm } from "@/components/forms/signup-form";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ArrowLink, ButtonLink } from "@/components/ui/button";
import { fetchPublic } from "@/lib/content/fetch";
import { POST_BY_SLUG_QUERY } from "@/lib/content/queries";
import type { Post } from "@/lib/content/types";
import { BLOG } from "@/lib/pages/blog";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";
import { blogPostingGraph } from "@/lib/seo/schema";

const getPost = cache((slug: string) => fetchPublic<Post>(POST_BY_SLUG_QUERY, { slug }));

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article" };
  return pageMetadata({ title: post.title ?? "Article", description: post.excerpt, path: routes.post(slug), seo: post.seo });
}

const dateFormat: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" };

/** Blog post (docs/design-spec.md 4.18). Dates are real CMS dates; "Updated" shows only when it differs. */
export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const path = routes.post(slug);
  const title = post.title ?? "Article";
  const published = post.publishedAt ? new Date(post.publishedAt) : null;
  const updated = new Date(post._updatedAt);
  const showUpdated = published && updated.toDateString() !== published.toDateString() && updated > published;

  return (
    <>
      {published && (
        <JsonLd
          nodes={blogPostingGraph({
            path,
            name: title,
            description: post.excerpt ?? undefined,
            datePublished: published.toISOString(),
            dateModified: updated.toISOString(),
            image: post.mainImage?.url,
          })}
        />
      )}
      <article className="room">
        <div className="wrap lg:max-w-[64rem]">
          <Breadcrumbs className="lg:mx-auto lg:max-w-[680px]"
            trail={[
              { name: "Home", path: "/" },
              { name: "Blog", path: routes.blogIndex() },
              { name: title, path },
            ]}
          />
          <header className="mt-6 max-w-[680px] lg:mx-auto">
            <h1 className="max-w-[20ch] text-h1 font-semibold">{title}</h1>
            <p className="mt-4 flex flex-wrap gap-x-2 text-small text-ink-muted">
              <Link href={BLOG.author.link.href} className="font-semibold text-teal hover:underline">
                {BLOG.author.byline}
              </Link>
              {published && (
                <>
                  <span aria-hidden="true">·</span>
                  <time dateTime={published.toISOString()}>{published.toLocaleDateString("en-US", dateFormat)}</time>
                </>
              )}
              {showUpdated && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Updated <time dateTime={updated.toISOString()}>{updated.toLocaleDateString("en-US", dateFormat)}</time>
                  </span>
                </>
              )}
            </p>
          </header>
          {post.mainImage && (
            <div className="mt-8 max-w-[960px] lg:mx-auto">
              <SanityImage image={post.mainImage} priority sizes="(min-width: 1024px) 960px, 100vw" />
            </div>
          )}
          <div className="prose mt-10 lg:mx-auto">
            <RichText value={post.body} />
          </div>

          {post.relatedResource?.slug && post.relatedResource.title && (
            <p className="lg:mx-auto mt-10 max-w-[680px]">
              <ArrowLink href={routes.freeResource(post.relatedResource.slug)}>{post.relatedResource.title}</ArrowLink>
            </p>
          )}

          <aside aria-labelledby="post-cta" data-tone="dark" className="lg:mx-auto mt-10 max-w-[680px] p-6 md:p-10">
            <h2 id="post-cta" className="text-h3 font-semibold text-paper">
              {BLOG.cta.heading}
            </h2>
            <p className="mt-3 text-fog">{BLOG.cta.body}</p>
            <ButtonLink href={BLOG.cta.link.href} className="mt-6">
              {BLOG.cta.link.label}
            </ButtonLink>
          </aside>

          <aside aria-label="About the author" className="lg:mx-auto mt-10 flex max-w-[680px] items-center gap-4 border-t border-line pt-8">
            <Image src="/images/anita-doorway.jpg" alt="" width={64} height={64} className="h-16 w-16 rounded-full object-cover object-[50%_20%]" />
            <div>
              <p className="text-small">{BLOG.author.line}</p>
              <ArrowLink href={BLOG.author.link.href}>{BLOG.author.link.label}</ArrowLink>
            </div>
          </aside>

          <div className="lg:mx-auto mt-14 max-w-[680px]">
            <SignupForm formLocation="inline_blog" leadSource="newsletter" askInterest heading="Get the startup checklist" headingLevel={2} buttonLabel="Email me the checklist" />
          </div>
        </div>
      </article>
    </>
  );
}
