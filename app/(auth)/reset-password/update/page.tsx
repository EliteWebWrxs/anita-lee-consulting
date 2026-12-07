import { AuthStatus } from "@/components/members/auth-status";
import { updatePassword } from "@/lib/auth/actions";
import { requireMember } from "@/lib/members/guards";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";

export const metadata = privateMetadata("Choose a new password");

/** Reached with the session created by the reset code or link. */
export default async function UpdatePasswordPage({ searchParams }: PageProps<"/reset-password/update">) {
  await requireMember(memberRoutes.resetPasswordUpdate());
  const query = await searchParams;

  return (
    <article>
      <h1>Choose a new password</h1>
      <AuthStatus error={query.error} />
      <form action={updatePassword}>
        <p>
          <label htmlFor="password">New password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required aria-describedby="password-rules" />
          <span id="password-rules">At least 10 characters, with letters and numbers.</span>
        </p>
        <p>
          <label htmlFor="confirm">Repeat new password</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} required />
        </p>
        <button type="submit">Save password</button>
      </form>
    </article>
  );
}
