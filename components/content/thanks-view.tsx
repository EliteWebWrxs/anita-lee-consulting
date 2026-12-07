import { TrackedDownload } from "@/components/analytics/tracked-download";
import { ContentText, Needed } from "@/components/content/needed";
import { RichText } from "@/components/content/rich-text";
import { Seal } from "@/components/rings/seal";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { isRenderable, isSlotRenderable } from "@/lib/content/needed";
import type { RichText as RichTextValue } from "@/lib/content/types";
import { THANKS_SHARED, type ThanksCopy } from "@/lib/pages/thanks";
import { Alert } from "@/components/ui/alert";

/**
 * Resource and newsletter thank-you page (docs/design-spec.md 4.17): seal,
 * H1, 1–2 lines, the delivery button, then exactly one next step in a
 * deep-teal panel with a brass button. Centred 560 px paper column.
 */
export function ThanksView({
  copy,
  heading,
  body,
  fileUrl,
  listFailed = false,
  notificationFailed = false,
  resourceId,
}: {
  /** Resource slug for resource_download. */
  resourceId?: string;
  copy: ThanksCopy;
  /** Sanity overrides. */
  heading?: string | null;
  body?: RichTextValue | null;
  fileUrl?: string | null;
  listFailed?: boolean;
  notificationFailed?: boolean;
}) {
  const action = copy.action;
  return (
    <div className="room">
      <div className="wrap max-w-[560px] text-center">
        <span className="inline-block">
          <Seal size={120} alt="" />
        </span>
        <h1 className="mt-8 text-h2 font-semibold">{heading ?? copy.heading}</h1>
        <div className="mt-4 text-left sm:text-center">
          {body ? <RichText value={body} /> : isRenderable(copy.body) && <ContentText text={copy.body} />}
        </div>

        {action?.kind === "download" &&
          (fileUrl ? (
            <TrackedDownload href={fileUrl} resourceId={resourceId ?? "resource"} className={buttonClass({ size: "lg", className: "mt-8 w-full sm:w-auto" })}>
              {/* "(PDF, [size])": the size slot drops with its brackets in production until it's known. */}
              {isSlotRenderable(action.label) ? <ContentText text={action.label} /> : action.label.split(" (")[0]}
            </TrackedDownload>
          ) : (
            <div className="mt-8">
              <Needed>PDF file in Sanity (delivery file for this resource)</Needed>
            </div>
          ))}
        {action?.kind === "link" && (
          <ButtonLink href={action.href} size="lg" className="mt-8 w-full sm:w-auto">
            {action.label}
          </ButtonLink>
        )}

        {listFailed ? (
          <Alert role="status" className="mt-8 text-left">
            {THANKS_SHARED.listFailed}
          </Alert>
        ) : (
          copy.confirmNote && <Alert className="mt-8 text-left">{THANKS_SHARED.confirmNote}</Alert>
        )}

        {notificationFailed && <Alert role="status" className="mt-6 text-left">We couldn&apos;t notify Anita about your request. You can email info@anitaleeconsulting.com for follow-up.</Alert>}
        <section data-tone="dark" aria-label="Next step" className="mt-12 p-6 text-left md:p-8">
          {copy.next.heading && <h2 className="text-h3 font-semibold text-paper">{copy.next.heading}</h2>}
          {copy.next.body && <p className="mt-3 text-fog">{copy.next.body}</p>}
          <ButtonLink href={copy.next.href} className={copy.next.heading || copy.next.body ? "mt-6" : ""}>
            {copy.next.label}
          </ButtonLink>
        </section>
      </div>
    </div>
  );
}
