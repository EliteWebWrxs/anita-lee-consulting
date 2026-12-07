import Link from "next/link";
import { AuthStatus } from "@/components/members/auth-status";
import { requestSignInCode } from "@/lib/auth/actions";
import { safeNextPath } from "@/lib/auth/redirect";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";
import { supabasePublicEnv } from "@/lib/supabase/env";

export const metadata = privateMetadata("Member sign in");

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const query = await searchParams;
  const next = safeNextPath(query.next);

  return (
    <article>
      <h1>Member sign in</h1>
      <AuthStatus error={query.error} notice={query.notice} />
      {!supabasePublicEnv ? (
        <p>Member sign-in isn’t set up yet. [NEEDED: Supabase project keys in .env.local]</p>
      ) : (
        <>
          <form action={requestSignInCode}>
            <input type="hidden" name="next" value={next} />
            <p>
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" required />
            </p>
            <button type="submit">Email me a 6-digit code</button>
          </form>
          <p>
            <Link href={memberRoutes.signInPassword(next)}>Use a password instead</Link>
          </p>
          <p>
            Bought with a different email? Use the link in your purchase email, or <Link href="/contact">contact us</Link>.
          </p>
        </>
      )}
    </article>
  );
}
