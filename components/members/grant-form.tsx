import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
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
    <form action={grantAccess} className="grid max-w-[42rem] gap-5 sm:grid-cols-2">
      <input type="hidden" name="returnTo" value={returnTo} />
      {userId ? (
        <input type="hidden" name="userId" value={userId} />
      ) : (
        <div className="min-w-0 space-y-3">
          <Label htmlFor="grant-email">Member email</Label>
          <Input id="grant-email" name="email" type="email" required />
        </div>
      )}
      <div className="min-w-0 space-y-3">
        <Label htmlFor="grant-course">Course</Label>
        <NativeSelect id="grant-course" name="courseKey" required>
          {courses.map((course) => (
            <option key={course._id} value={course._id}>
              {course.title ?? course._id}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="min-w-0 space-y-3">
        <Label htmlFor="grant-source">Type</Label>
        <NativeSelect id="grant-source" name="source" defaultValue="admin_grant">
          <option value="admin_grant">Grant</option>
          <option value="comp">Complimentary</option>
        </NativeSelect>
      </div>
      <div className="min-w-0 space-y-3">
        <Label htmlFor="grant-note">Note (optional)</Label>
        <Input id="grant-note" name="note" maxLength={500} />
      </div>
      <Button type="submit" disabled={courses.length === 0} className="w-full sm:col-span-2 sm:w-fit">
        Grant access
      </Button>
    </form>
  );
}
