import Link from "next/link";
import { Needed } from "@/components/content/needed";
import { fetchPublic } from "@/lib/content/fetch";
import { POSTS_QUERY } from "@/lib/content/queries";
import type { PostSummary } from "@/lib/content/types";
import { routes } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "Blog: Business Guidance for Clinician Entrepreneurs", path: routes.blogIndex() });

export default async function BlogIndexPage() {
  const posts = (await fetchPublic<PostSummary[]>(POSTS_QUERY)) ?? [];
  return (
    <article>
      <nav aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li aria-current="page">Blog</li>
        </ol>
      </nav>
      <h1>Blog</h1>
      {posts.length === 0 ? (
        <Needed>first articles (docs/seo-plan.md section 7)</Needed>
      ) : (
        <ul>
          {posts.map((post) => (
            <li key={post._id}>
              <article>
                <h2>
                  <Link href={routes.post(post.slug)}>{post.title}</Link>
                </h2>
                {post.publishedAt && <time dateTime={post.publishedAt}>{post.publishedAt.slice(0, 10)}</time>}
                {post.excerpt && <p>{post.excerpt}</p>}
              </article>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
