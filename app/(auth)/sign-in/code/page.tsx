import Link from "next/link";
import { CodeInput } from "@/components/auth/code-input";
import { AuthHeading } from "@/components/auth/auth-parts";
import { ResendCode } from "@/components/auth/resend-code";
import { SubmitButton } from "@/components/auth/submit-button";
import { AuthStatus } from "@/components/members/auth-status";
import { verifySignInCode } from "@/lib/auth/actions";
import { maskEmail, readPendingEmail } from "@/lib/auth/pending-email";
import { safeNextPath } from "@/lib/auth/redirect";
import { AUTH_COPY } from "@/lib/members/member-copy";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Check your email");

/** Code entry (design-spec 6.2): one input, auto-submits at 6 digits. The email is masked and read from the httpOnly cookie. */
export default async function SignInCodePage({ searchParams }: PageProps<"/sign-in/code">) {
  const query = await searchParams;
  const next = safeNextPath(query.next);
  const email = await readPendingEmail();
  const copy = AUTH_COPY.code;
  const body = email ? copy.body(maskEmail(email)) : null;
  const codeError = query.error === "code" || query.error === "code-format";

  return (
    <>
      <AuthHeading title={copy.title}>
        <p>
          {body ? (
            <>
              {body.lead}
              <strong>{body.email}</strong>
              {body.tail}
            </>
          ) : (
            copy.bodyNoEmail
          )}
        </p>
      </AuthHeading>
      <div id="code-status">
        <AuthStatus error={query.error} notice={query.notice === "resent" ? "resent" : undefined} />
      </div>
      <form action={verifySignInCode} className="mt-8 flex flex-col gap-6">
        <input type="hidden" name="next" value={next} />
        <CodeInput id="code" label={copy.label} invalid={codeError} errorId="code-status" />
        <SubmitButton pendingLabel={copy.checking}>{copy.button}</SubmitButton>
      </form>
      <div className="mt-6 border-t border-(--m-line)">
        <ResendCode next={next} className="border-b border-(--m-line) py-1" />
        <Link href={memberRoutes.signIn(next)} className="flex min-h-12 items-center border-b border-(--m-line) font-semibold text-(--m-primary) hover:underline">
          {copy.differentEmail}
        </Link>
      </div>
      <p className="mt-6 text-small text-(--m-text-muted)">{copy.fallback}</p>
    </>
  );
}
