import { ThanksView } from "@/components/content/thanks-view";
import { SUBSCRIBED } from "@/lib/pages/thanks";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata(SUBSCRIBED.title);

/** Mailchimp's double opt-in confirmation redirect (docs/integrations.md). noindex, not in the sitemap. */
export default function SubscribedPage() {
  return <ThanksView copy={SUBSCRIBED} />;
}
