import Link from "next/link";
import { AuthStatus } from "@/components/members/auth-status";
import { requestPasswordReset, verifyResetCode } from "@/lib/auth/actions";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Reset your password");

/** Step 1: request a reset email. Step 2 (after `?notice=sent`): enter its 6-digit code, or use its link. */
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const query = await searchParams;
  const sent = query.notice === "sent";

  return (
    <article>
      <h1>Reset your password</h1>
      <AuthStatus error={query.error} notice={query.notice} />
      {sent ? (
        <form action={verifyResetCode}>
          <p>
            <label htmlFor="code">6-digit code from the email</label>
            <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
          </p>
          <button type="submit">Continue</button>
        </form>
      ) : (
        <form action={requestPasswordReset}>
          <p>
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="email" required />
          </p>
          <button type="submit">Email me a reset code</button>
        </form>
      )}
      <p>
        <Link href={memberRoutes.signIn()}>Back to sign in</Link>
      </p>
    </article>
  );
}
