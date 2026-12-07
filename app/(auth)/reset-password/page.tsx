import { AuthHeading, AuthLinks, EmailField } from "@/components/auth/auth-parts";
import { CodeInput } from "@/components/auth/code-input";
import { SubmitButton } from "@/components/auth/submit-button";
import { AuthStatus, StatusBlock } from "@/components/members/auth-status";
import { requestPasswordReset, verifyResetCode } from "@/lib/auth/actions";
import { AUTH_COPY } from "@/lib/members/member-copy";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Reset your password");

/**
 * Step 1: request a reset email (non-revealing answer). Step 2 (after
 * `?notice=sent`): the email's link works directly, or enter its 6-digit code here.
 */
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const query = await searchParams;
  const sent = query.notice === "sent";
  const copy = AUTH_COPY.reset;

  return (
    <>
      <AuthHeading title={copy.title}>{!sent && <p>{copy.body}</p>}</AuthHeading>
      {sent && (
        <div className="mt-6">
          <StatusBlock kind="status">{copy.sent}</StatusBlock>
        </div>
      )}
      <div id="reset-status">
        <AuthStatus error={query.error} />
      </div>
      {sent ? (
        <form action={verifyResetCode} className="mt-8 flex flex-col gap-6">
          <CodeInput id="code" label={copy.codeLabel} invalid={query.error === "code" || query.error === "code-format"} errorId="reset-status" />
          <SubmitButton pendingLabel={AUTH_COPY.code.checking}>{copy.codeButton}</SubmitButton>
        </form>
      ) : (
        <form action={requestPasswordReset} className="mt-8 flex flex-col gap-6">
          <EmailField label={AUTH_COPY.signIn.email} />
          <SubmitButton pendingLabel={AUTH_COPY.signIn.sending}>{copy.button}</SubmitButton>
        </form>
      )}
      <AuthLinks links={[{ href: memberRoutes.signIn(), label: copy.back }]} />
    </>
  );
}
