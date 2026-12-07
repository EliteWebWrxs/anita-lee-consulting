import Link from "next/link";
import { GrantForm } from "@/components/members/grant-form";
import { ADMIN_STATUS } from "@/lib/admin/status";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSE_KEYS_QUERY } from "@/lib/courses/queries";
import { requireAdmin } from "@/lib/members/guards";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";
import { revokeAccess } from "./actions";

export const metadata = privateMetadata("Members");

/** Anita's admin: members, pending grants, grant access. Non-admins get a 404. */
export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const { supabase } = await requireAdmin(memberRoutes.admin());
  const query = await searchParams;
  const search = typeof query.q === "string" ? query.q.slice(0, 100) : "";
  const status = typeof query.status === "string" ? ADMIN_STATUS[query.status] : undefined;

  const [{ data: members, error }, { data: pending }, courses] = await Promise.all([
    supabase.rpc("admin_list_members", { p_search: search || null, p_limit: 50, p_offset: 0 }),
    supabase
      .from("entitlements")
      .select("id, email, course_key, source, granted_at")
      .is("user_id", null)
      .is("revoked_at", null)
      .order("granted_at", { ascending: false }),
    fetchCourses<{ _id: string; title: string | null }[]>(PUBLIC_COURSE_KEYS_QUERY),
  ]);
  const courseTitle = (key: string) => courses?.find((c) => c._id === key)?.title ?? key;

  return (
    <article>
      <h1>Members</h1>
      {status && <p role="status">{status}</p>}

      <form role="search" action={memberRoutes.admin()}>
        <label htmlFor="q">Search by email or name</label>
        <input id="q" name="q" type="search" defaultValue={search} />
        <button type="submit">Search</button>
      </form>

      {error ? (
        <p role="alert">Members could not be loaded.</p>
      ) : (
        <table>
          <caption>Members{search ? ` matching “${search}”` : ""}</caption>
          <thead>
            <tr>
              <th scope="col">Email</th>
              <th scope="col">Name</th>
              <th scope="col">Courses</th>
              <th scope="col">Last sign in</th>
            </tr>
          </thead>
          <tbody>
            {(members ?? []).map((member) => (
              <tr key={member.user_id}>
                <th scope="row">
                  <Link href={memberRoutes.adminMember(member.user_id)}>{member.email}</Link>
                  {member.is_admin ? " (admin)" : ""}
                  {member.email_confirmed ? "" : " (unconfirmed)"}
                </th>
                <td>{member.display_name}</td>
                <td>{member.active_course_keys.map(courseTitle).join(", ") || "None"}</td>
                <td>{member.last_sign_in_at?.slice(0, 10) ?? "Never"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <section aria-labelledby="pending">
        <h2 id="pending">Waiting for sign-up</h2>
        {pending && pending.length > 0 ? (
          <ul>
            {pending.map((row) => (
              <li key={row.id}>
                {row.email}: {courseTitle(row.course_key)} ({row.source})
                <form action={revokeAccess}>
                  <input type="hidden" name="entitlementId" value={row.id} />
                  <input type="hidden" name="returnTo" value={memberRoutes.admin()} />
                  <button type="submit">Revoke</button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p>None.</p>
        )}
      </section>

      <section aria-labelledby="grant">
        <h2 id="grant">Grant access by email</h2>
        {courses ? <GrantForm courses={courses} returnTo={memberRoutes.admin()} /> : <p>The courses dataset is not configured.</p>}
      </section>
    </article>
  );
}
