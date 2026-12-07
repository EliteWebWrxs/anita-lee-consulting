import { AuthHeading, AuthLinks, EmailField } from "@/components/auth/auth-parts";
import { SubmitButton } from "@/components/auth/submit-button";
import { Needed } from "@/components/content/needed";
import { AuthStatus, StatusBlock } from "@/components/members/auth-status";
import { requestSignInCode } from "@/lib/auth/actions";
import { safeNextPath } from "@/lib/auth/redirect";
import { AUTH_COPY } from "@/lib/members/member-copy";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";
import { supabasePublicEnv } from "@/lib/supabase/env";

export const metadata = privateMetadata("Sign in");

/** Sign in with an emailed 6-digit code (design-spec 6.2). Never reveals whether an account exists. */
export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const query = await searchParams;
  const next = safeNextPath(query.next);
  const copy = AUTH_COPY.signIn;

  return (
    <>
      <AuthHeading title={copy.title}>
        <p>{copy.body}</p>
      </AuthHeading>
      <AuthStatus error={query.error} notice={query.notice} />
      {!supabasePublicEnv ? (
        <div className="mt-8 flex flex-col gap-4">
          <StatusBlock kind="status">{AUTH_COPY.notConfigured}</StatusBlock>
          <Needed>Supabase project keys in .env.local</Needed>
        </div>
      ) : (
        <>
          <form action={requestSignInCode} className="mt-8 flex flex-col gap-6">
            <input type="hidden" name="next" value={next} />
            <EmailField label={copy.email} />
            <SubmitButton pendingLabel={copy.sending}>{copy.button}</SubmitButton>
          </form>
          <AuthLinks
            links={[
              { href: memberRoutes.signInPassword(next), label: copy.usePassword },
              { href: memberRoutes.otherEmail(), label: copy.otherEmail },
            ]}
          />
          <p className="mt-6 text-small text-(--m-text-muted)">{copy.note}</p>
        </>
      )}
    </>
  );
}
