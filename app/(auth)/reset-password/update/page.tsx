import { AuthHeading } from "@/components/auth/auth-parts";
import { PasswordInput } from "@/components/auth/password-input";
import { SubmitButton } from "@/components/auth/submit-button";
import { AuthStatus } from "@/components/members/auth-status";
import { updatePassword } from "@/lib/auth/actions";
import { requireMember } from "@/lib/members/guards";
import { AUTH_COPY, PASSWORD_MIN_LENGTH } from "@/lib/members/member-copy";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Choose a new password");

/** Reached with the session created by the reset code or link. Rules tick live; the server checks them again. */
export default async function UpdatePasswordPage({ searchParams }: PageProps<"/reset-password/update">) {
  await requireMember(memberRoutes.resetPasswordUpdate());
  const query = await searchParams;
  const copy = AUTH_COPY.update;
  const [lengthRule = "", mixRule = ""] = copy.rules;

  return (
    <>
      <AuthHeading title={copy.title} />
      <AuthStatus error={query.error} />
      <form action={updatePassword} className="mt-8 flex flex-col gap-6">
        <PasswordInput
          id="password"
          name="password"
          label={copy.password}
          autoComplete="new-password"
          showLabel={AUTH_COPY.password.show}
          minLength={PASSWORD_MIN_LENGTH}
          rules={[
            { label: lengthRule, test: "length" },
            { label: mixRule, test: "letters-digits" },
          ]}
        />
        <PasswordInput id="confirm" name="confirm" label={copy.confirm} autoComplete="new-password" showLabel={AUTH_COPY.password.show} minLength={PASSWORD_MIN_LENGTH} />
        <SubmitButton pendingLabel={copy.button}>{copy.button}</SubmitButton>
      </form>
    </>
  );
}
