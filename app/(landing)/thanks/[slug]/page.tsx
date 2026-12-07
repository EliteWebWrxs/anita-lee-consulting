import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PurchaseThanks } from "@/components/commerce/purchase-thanks";
import { ThanksView } from "@/components/content/thanks-view";
import { getFreeResourceThanks } from "@/lib/content/resources";
import { THANKS } from "@/lib/pages/thanks";
import { PURCHASE_THANKS_SLUG as PURCHASE_SLUG } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

/** Thank-you and delivery page. noindex, not in the sitemap, not linked publicly (docs/seo-plan.md 5.1). */
export async function generateMetadata({ params }: PageProps<"/thanks/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PURCHASE_SLUG) return privateMetadata("Payment received");
  const thanks = THANKS[slug] ? null : await getFreeResourceThanks(slug);
  return privateMetadata(THANKS[slug]?.title ?? thanks?.thankYouHeading ?? "Thank you");
}

/**
 * Typed copy per slug (docs/content/pages/thanks-and-delivery.md); a Sanity
 * free resource's thank-you fields override it. `?list=retry` shows the
 * Mailchimp-failed note instead of the confirm note.
 */
export default async function ThanksPage({ params, searchParams }: PageProps<"/thanks/[slug]">) {
  const { slug } = await params;
  if (slug === PURCHASE_SLUG) return <PurchaseThanks />;
  const listFailed = (await searchParams).list === "retry";
  const notificationFailed = (await searchParams).notification === "retry";
  const thanks = slug === "newsletter" ? null : await getFreeResourceThanks(slug);
  const copy = THANKS[slug];
  if (!copy && !thanks) notFound();

  const fileUrl = thanks?.deliveryMethod === "file" ? thanks.deliveryFileUrl : null;
  return (
    <ThanksView
      copy={
        copy ?? {
          title: thanks?.title ?? "Thank you",
          heading: "Thank you",
          body: "",
          confirmNote: true,
          action: thanks?.deliveryMethod === "file" ? { kind: "download", label: `Download ${thanks.title ?? ""}`.trim() } : undefined,
          next: THANKS.newsletter!.next,
        }
      }
      heading={thanks?.thankYouHeading}
      body={thanks?.thankYouBody}
      fileUrl={fileUrl}
      listFailed={listFailed}
      notificationFailed={notificationFailed}
      resourceId={slug}
    />
  );
}
