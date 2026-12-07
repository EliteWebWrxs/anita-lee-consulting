import Link from "next/link";
import { notFound } from "next/navigation";
import { GrantForm } from "@/components/members/grant-form";
import { ADMIN_STATUS } from "@/lib/admin/status";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSE_KEYS_QUERY } from "@/lib/courses/queries";
import { requireAdmin } from "@/lib/members/guards";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";
import { restoreAccess, revokeAccess } from "../../actions";

export const metadata = privateMetadata("Member");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** One member's entitlements (admin RLS read) with revoke and restore. */
export default async function AdminMemberPage({ params, searchParams }: PageProps<"/admin/members/[userId]">) {
  const { userId } = await params;
  const path = memberRoutes.adminMember(userId);
  const { supabase } = await requireAdmin(path);
  if (!UUID.test(userId)) notFound();
  const query = await searchParams;
  const status = typeof query.status === "string" ? ADMIN_STATUS[query.status] : undefined;

  const [{ data: profile }, { data: entitlements }, { data: orders }, courses] = await Promise.all([
    supabase.from("profiles").select("display_name, created_at").eq("id", userId).maybeSingle(),
    supabase
      .from("entitlements")
      .select("id, course_key, source, granted_at, expires_at, revoked_at, revoke_reason")
      .eq("user_id", userId)
      .order("granted_at", { ascending: false }),
    supabase.from("orders").select("id, status, amount_total, currency, created_at").eq("user_id", userId),
    fetchCourses<{ _id: string; title: string | null }[]>(PUBLIC_COURSE_KEYS_QUERY),
  ]);
  if (!profile) notFound();
  const courseTitle = (key: string) => courses?.find((c) => c._id === key)?.title ?? key;

  return (
    <article>
      <p>
        <Link href={memberRoutes.admin()}>← All members</Link>
      </p>
      <h1>{profile.display_name ?? "Member"}</h1>
      {status && <p role="status">{status}</p>}

      <section aria-labelledby="access">
        <h2 id="access">Course access</h2>
        {entitlements && entitlements.length > 0 ? (
          <ul>
            {entitlements.map((row) => (
              <li key={row.id}>
                {courseTitle(row.course_key)}: {row.revoked_at ? `revoked (${row.revoke_reason})` : "active"}, {row.source}, since{" "}
                {row.granted_at.slice(0, 10)}
                {row.expires_at ? `, until ${row.expires_at.slice(0, 10)}` : ""}
                <form action={row.revoked_at ? restoreAccess : revokeAccess}>
                  <input type="hidden" name="entitlementId" value={row.id} />
                  <input type="hidden" name="returnTo" value={path} />
                  <label htmlFor={`note-${row.id}`}>Note</label>
                  <input id={`note-${row.id}`} name="note" maxLength={500} />
                  <button type="submit">{row.revoked_at ? "Restore" : "Revoke"}</button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p>No course access.</p>
        )}
      </section>

      <section aria-labelledby="grant">
        <h2 id="grant">Grant a course</h2>
        {courses ? <GrantForm courses={courses} userId={userId} returnTo={path} /> : <p>The courses dataset is not configured.</p>}
      </section>

      <section aria-labelledby="orders">
        <h2 id="orders">Orders</h2>
        {orders && orders.length > 0 ? (
          <ul>
            {orders.map((order) => (
              <li key={order.id}>
                {order.created_at.slice(0, 10)}: {order.status}, {(order.amount_total / 100).toFixed(2)} {order.currency.toUpperCase()}
              </li>
            ))}
          </ul>
        ) : (
          <p>No orders.</p>
        )}
      </section>
    </article>
  );
}
