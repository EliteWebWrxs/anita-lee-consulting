import Link from "next/link";
import { AuthStatus } from "@/components/members/auth-status";
import { signInWithPassword } from "@/lib/auth/actions";
import { safeNextPath } from "@/lib/auth/redirect";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Sign in with password");

export default async function PasswordSignInPage({ searchParams }: PageProps<"/sign-in/password">) {
  const query = await searchParams;
  const next = safeNextPath(query.next);

  return (
    <article>
      <h1>Sign in with a password</h1>
      <AuthStatus error={query.error} notice={query.notice} />
      <form action={signInWithPassword}>
        <input type="hidden" name="next" value={next} />
        <p>
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
        </p>
        <p>
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </p>
        <button type="submit">Sign in</button>
      </form>
      <p>
        <Link href={memberRoutes.signIn(next)}>Email me a code instead</Link>
      </p>
      <p>
        <Link href={memberRoutes.resetPassword()}>Forgot your password?</Link>
      </p>
    </article>
  );
}
