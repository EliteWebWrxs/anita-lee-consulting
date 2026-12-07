import { redirect } from "next/navigation";
import { memberRoutes } from "@/lib/routes";

/**
 * The "Courses" tab target (docs/design-spec.md 6.1). The full owned-courses
 * list is phase 4; until then the dashboard, which lists every owned course,
 * is the destination.
 */
export default function MemberCoursesPage() {
  redirect(memberRoutes.dashboard());
}
