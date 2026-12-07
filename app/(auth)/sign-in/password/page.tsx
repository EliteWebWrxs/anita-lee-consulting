import { AuthHeading, AuthLinks, EmailField } from "@/components/auth/auth-parts";
import { PasswordInput } from "@/components/auth/password-input";
import { SubmitButton } from "@/components/auth/submit-button";
import { AuthStatus } from "@/components/members/auth-status";
import { signInWithPassword } from "@/lib/auth/actions";
import { safeNextPath } from "@/lib/auth/redirect";
import { AUTH_COPY } from "@/lib/members/member-copy";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Sign in with a password");

export default async function PasswordSignInPage({ searchParams }: PageProps<"/sign-in/password">) {
  const query = await searchParams;
  const next = safeNextPath(query.next);
  const copy = AUTH_COPY.password;

  return (
    <>
      <AuthHeading title={copy.title} />
      <AuthStatus error={query.error} notice={query.notice} />
      <form action={signInWithPassword} className="mt-8 flex flex-col gap-6">
        <input type="hidden" name="next" value={next} />
        <EmailField label={copy.email} />
        <PasswordInput id="password" name="password" label={copy.password} autoComplete="current-password" showLabel={copy.show} />
        <SubmitButton pendingLabel={copy.button}>{copy.button}</SubmitButton>
      </form>
      <AuthLinks
        links={[
          { href: memberRoutes.resetPassword(), label: copy.forgot },
          { href: memberRoutes.signIn(next), label: copy.useCode },
        ]}
      />
    </>
  );
}
