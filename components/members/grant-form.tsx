import { grantAccess } from "@/app/admin/actions";

/** Grant a course to a member (by user id) or to an email (pending until they sign up). */
export function GrantForm({
  courses,
  userId,
  returnTo,
}: {
  courses: { _id: string; title: string | null }[];
  userId?: string;
  returnTo: string;
}) {
  return (
    <form action={grantAccess}>
      <input type="hidden" name="returnTo" value={returnTo} />
      {userId ? (
        <input type="hidden" name="userId" value={userId} />
      ) : (
        <p>
          <label htmlFor="grant-email">Member email</label>
          <input id="grant-email" name="email" type="email" required />
        </p>
      )}
      <p>
        <label htmlFor="grant-course">Course</label>
        <select id="grant-course" name="courseKey" required>
          {courses.map((course) => (
            <option key={course._id} value={course._id}>
              {course.title ?? course._id}
            </option>
          ))}
        </select>
      </p>
      <p>
        <label htmlFor="grant-source">Type</label>
        <select id="grant-source" name="source" defaultValue="admin_grant">
          <option value="admin_grant">Grant</option>
          <option value="comp">Complimentary</option>
        </select>
      </p>
      <p>
        <label htmlFor="grant-note">Note (optional)</label>
        <input id="grant-note" name="note" maxLength={500} />
      </p>
      <button type="submit" disabled={courses.length === 0}>
        Grant access
      </button>
    </form>
  );
}
