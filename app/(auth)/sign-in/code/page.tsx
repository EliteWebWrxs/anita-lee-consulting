import Link from "next/link";
import { AuthStatus } from "@/components/members/auth-status";
import { verifySignInCode } from "@/lib/auth/actions";
import { safeNextPath } from "@/lib/auth/redirect";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Enter your code");

export default async function SignInCodePage({ searchParams }: PageProps<"/sign-in/code">) {
  const query = await searchParams;
  const next = safeNextPath(query.next);

  return (
    <article>
      <h1>Enter your code</h1>
      <AuthStatus error={query.error} notice={query.notice} />
      <p>We sent a 6-digit code to your email. The email also has a sign-in link you can use instead.</p>
      <form action={verifySignInCode}>
        <input type="hidden" name="next" value={next} />
        <p>
          <label htmlFor="code">6-digit code</label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
          />
        </p>
        <button type="submit">Sign in</button>
      </form>
      <p>
        <Link href={memberRoutes.signIn(next)}>Send a new code</Link>
      </p>
    </article>
  );
}
