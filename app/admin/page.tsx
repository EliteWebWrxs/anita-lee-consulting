import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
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
    <article className="admin-page">
      <h1 className="text-[1.75rem] leading-tight font-semibold">Members</h1>
      {status && <Alert role="status" className="mt-6">{status}</Alert>}

      <form role="search" action={memberRoutes.admin()} className="my-8 flex flex-col items-start gap-4 sm:flex-row sm:items-end">
        <div className="w-full max-w-[32rem]">
          <Label htmlFor="q">Search by email or name</Label>
          <Input id="q" name="q" type="search" defaultValue={search} className="mt-3" />
        </div>
        <Button type="submit" variant="secondary">Search</Button>
      </form>

      {error ? (
        <Alert role="alert" variant="destructive">Members could not be loaded.</Alert>
      ) : (
        <div className="admin-table-frame">
          <table className="admin-table">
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
                  <th scope="row" data-label="Email">
                    <Link className="inline-link" href={memberRoutes.adminMember(member.user_id)}>{member.email}</Link>
                    {member.is_admin && <span className="admin-badge">admin</span>}
                    {!member.email_confirmed && <span className="admin-badge">unconfirmed</span>}
                  </th>
                  <td data-label="Name">{member.display_name || "—"}</td>
                  <td data-label="Courses">{member.active_course_keys.map(courseTitle).join(", ") || "None"}</td>
                  <td data-label="Last sign in">{member.last_sign_in_at?.slice(0, 10) ?? "Never"}</td>
                </tr>
              ))}
              {members?.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-fg-muted">No members{search ? ` matching “${search}”` : ""}.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <section aria-labelledby="pending">
        <h2 className="mb-5 text-[1.375rem] font-semibold" id="pending">Waiting for sign-up</h2>
        {pending && pending.length > 0 ? (
          <ul className="admin-rows">
            {pending.map((row) => (
              <li key={row.id} className="admin-row">
                {row.email}: {courseTitle(row.course_key)} ({row.source})
                <form action={revokeAccess}>
                  <input type="hidden" name="entitlementId" value={row.id} />
                  <input type="hidden" name="returnTo" value={memberRoutes.admin()} />
                  <Button type="submit" variant="secondary" className="border-danger text-danger">Revoke</Button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p>None.</p>
        )}
      </section>

      <section aria-labelledby="grant">
        <h2 className="mb-5 text-[1.375rem] font-semibold" id="grant">Grant access by email</h2>
        {courses ? <GrantForm courses={courses} returnTo={memberRoutes.admin()} /> : <p>Course content is not connected to Sanity yet.</p>}
      </section>
    </article>
  );
}
