import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { RichText } from "@/components/content/rich-text";
import { SignupForm } from "@/components/forms/signup-form";
import { SanityImage } from "@/components/content/sanity-image";
import { fetchPublic } from "@/lib/content/fetch";
import { POST_BY_SLUG_QUERY } from "@/lib/content/queries";
import type { Post } from "@/lib/content/types";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

const getPost = cache((slug: string) => fetchPublic<Post>(POST_BY_SLUG_QUERY, { slug }));

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article" };
  return pageMetadata({ title: post.title ?? "Article", description: post.excerpt, path: routes.post(slug), seo: post.seo });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <article>
      <nav aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href={routes.blogIndex()}>Blog</Link>
          </li>
          <li aria-current="page">{post.title}</li>
        </ol>
      </nav>
      <h1>{post.title}</h1>
      <p>
        {post.author?.name && <>By {post.author.name}. </>}
        {post.publishedAt && <time dateTime={post.publishedAt}>{post.publishedAt.slice(0, 10)}</time>}
      </p>
      <SanityImage image={post.mainImage} priority sizes="(max-width: 720px) 100vw, 720px" />
      <RichText value={post.body} />
      <SignupForm formLocation="inline_blog" leadSource="newsletter" askInterest heading="Get new articles by email" />
      {post.relatedResource?.slug && (
        <aside aria-label="Free resource">
          <p>
            <Link href={routes.freeResource(post.relatedResource.slug)}>{post.relatedResource.title}</Link>
          </p>
        </aside>
      )}
    </article>
  );
}
