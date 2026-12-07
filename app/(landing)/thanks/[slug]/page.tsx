import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Needed } from "@/components/content/needed";
import { RichText } from "@/components/content/rich-text";
import { getFreeResourceThanks } from "@/lib/content/resources";
import { routes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

/** Thank-you and delivery page. noindex, not in the sitemap, not linked publicly (docs/seo-plan.md 5.1). */
export async function generateMetadata({ params }: PageProps<"/thanks/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const thanks = await getFreeResourceThanks(slug);
  return privateMetadata(thanks?.thankYouHeading ?? "Thank you");
}

export default async function ThanksPage({ params }: PageProps<"/thanks/[slug]">) {
  const { slug } = await params;
  const thanks = await getFreeResourceThanks(slug);
  if (!thanks) notFound();

  const deliveryHref =
    thanks.deliveryMethod === "file" ? thanks.deliveryFileUrl : thanks.deliveryMethod === "email" ? null : thanks.deliveryPath;

  return (
    <article>
      <h1>{thanks.thankYouHeading ?? "Thank you"}</h1>
      {thanks.thankYouBody ? <RichText value={thanks.thankYouBody} /> : <Needed>thank-you message in Sanity</Needed>}
      {deliveryHref && (
        <p>
          <a href={deliveryHref}>Get {thanks.title ?? "your resource"}</a>
        </p>
      )}
      <p>Confirm your email to get the rest of the series.</p>
      <p>
        <Link href={routes.resourcesIndex()}>More free resources</Link>
      </p>
    </article>
  );
}
