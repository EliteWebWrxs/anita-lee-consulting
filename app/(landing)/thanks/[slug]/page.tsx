import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PurchaseThanks } from "@/components/commerce/purchase-thanks";
import { Needed } from "@/components/content/needed";
import { RichText } from "@/components/content/rich-text";
import { getFreeResourceThanks } from "@/lib/content/resources";
import { PURCHASE_THANKS_SLUG as PURCHASE_SLUG, routes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

/** Thank-you and delivery page. noindex, not in the sitemap, not linked publicly (docs/seo-plan.md 5.1). */
export async function generateMetadata({ params }: PageProps<"/thanks/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PURCHASE_SLUG) return privateMetadata("Thank you for your purchase");
  const thanks = await getFreeResourceThanks(slug);
  return privateMetadata(thanks?.thankYouHeading ?? "Thank you");
}

export default async function ThanksPage({ params, searchParams }: PageProps<"/thanks/[slug]">) {
  const { slug } = await params;
  if (slug === PURCHASE_SLUG) return <PurchaseThanks />;
  const listFailed = (await searchParams).list === "retry";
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
      {listFailed ? (
        <p role="status">
          Your resource is ready above. We couldn’t add you to the email list just now, so you won’t get the follow-up
          emails. You can sign up again later from the footer of any page.
        </p>
      ) : (
        <p>Check your inbox and confirm your email to get the rest of the series.</p>
      )}
      <p>
        <Link href={routes.resourcesIndex()}>More free resources</Link>
      </p>
    </article>
  );
}
