import Link from "next/link";
import { AuthStatus } from "@/components/members/auth-status";
import { signOut } from "@/lib/auth/actions";
import { requireMember } from "@/lib/members/guards";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";
import { openBillingPortal, updateDisplayName } from "./actions";

export const metadata = privateMetadata("Account");

const money = (cents: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);

export default async function AccountPage({ searchParams }: PageProps<"/members/account">) {
  const { supabase, viewer } = await requireMember(memberRoutes.account());
  const query = await searchParams;

  const [{ data: profile }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", viewer.userId).maybeSingle(),
    supabase.from("orders").select("id, status, amount_total, currency, created_at").order("created_at", { ascending: false }),
  ]);

  return (
    <article>
      <h1>Account</h1>
      <AuthStatus notice={query.notice} />
      {query.notice === "profile-saved" && <p role="status">Saved.</p>}
      {query.notice === "profile-error" && <p role="alert">We couldn’t save that. Please try again.</p>}

      <section aria-labelledby="profile">
        <h2 id="profile">Profile</h2>
        <p>Email: {viewer.email ?? "unknown"}</p>
        <form action={updateDisplayName}>
          <label htmlFor="displayName">Display name</label>
          <input id="displayName" name="displayName" maxLength={80} defaultValue={profile?.display_name ?? ""} autoComplete="name" />
          <button type="submit">Save</button>
        </form>
        <p>
          <Link href={memberRoutes.resetPasswordUpdate()}>Set or change your password</Link>
        </p>
      </section>

      <section aria-labelledby="billing">
        <h2 id="billing">Purchases and billing</h2>
        {orders && orders.length > 0 ? (
          <ul>
            {orders.map((order) => (
              <li key={order.id}>
                <time dateTime={order.created_at}>{order.created_at.slice(0, 10)}</time>: {money(order.amount_total, order.currency)} ({order.status})
              </li>
            ))}
          </ul>
        ) : (
          <p>No purchases yet.</p>
        )}
        {query.notice === "billing-none" && <p role="status">There are no Stripe receipts for this account yet.</p>}
        {query.notice === "billing-unavailable" && (
          <p role="alert">Billing is unavailable right now. Please try again in a few minutes.</p>
        )}
        <form action={openBillingPortal}>
          <button type="submit">Receipts and payment methods</button>
        </form>
      </section>

      <section aria-labelledby="support">
        <h2 id="support">Help</h2>
        <p>
          <Link href="/contact">Contact support</Link>
        </p>
        <form action={signOut}>
          <button type="submit">Sign out</button>
        </form>
      </section>
    </article>
  );
}
