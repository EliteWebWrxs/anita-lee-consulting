import { AuthHeading, AuthLinks } from "@/components/auth/auth-parts";
import { ButtonLink } from "@/components/ui/button";
import { AUTH_COPY } from "@/lib/members/member-copy";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Bought with a different email?");

/**
 * "Bought with a different email?" (member-area.md). The content's dedicated
 * request form isn't built yet; the contact form takes the same request.
 */
export default function OtherEmailPage() {
  const copy = AUTH_COPY.otherEmail;
  return (
    <>
      <AuthHeading title={copy.title}>
        <p>
          {copy.body} <strong>{copy.bodyButton}</strong>.
        </p>
      </AuthHeading>
      <p className="mt-6">{copy.cantFind}</p>
      <ButtonLink href="/contact" size="lg" className="mt-8 w-full">
        {copy.contact}
      </ButtonLink>
      <AuthLinks links={[{ href: memberRoutes.signIn(), label: AUTH_COPY.reset.back }]} />
    </>
  );
}
