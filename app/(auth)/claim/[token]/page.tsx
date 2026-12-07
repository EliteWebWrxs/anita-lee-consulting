import { notFound } from "next/navigation";
import Link from "next/link";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSES_BY_ID_QUERY } from "@/lib/courses/queries";
import type { CourseOutline } from "@/lib/courses/types";
import { requireMember } from "@/lib/members/guards";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";
import { confirmClaim } from "./actions";
import { isClaimToken } from "./token";

export const metadata = privateMetadata("Add a course to your account");

/**
 * "Paid with a different email" claim link. Signed-out visitors sign in first
 * and come back. claim_preview shows what will be added; nothing changes until
 * the member confirms (claim_with_token, single use, expiring).
 */
export default async function ClaimPage({ params, searchParams }: PageProps<"/claim/[token]">) {
  const { token } = await params;
  if (!isClaimToken(token)) notFound();
  const { supabase, viewer } = await requireMember(memberRoutes.claim(token));
  const query = await searchParams;

  const { data, error } = await supabase.rpc("claim_preview", { p_token: token });
  const preview = error ? null : (data?.[0] ?? null);

  if (!preview || preview.status !== "valid") {
    const reason =
      preview?.status === "used"
        ? "This link has already been used."
        : preview?.status === "expired"
          ? "This link has expired."
          : "This link isn't valid.";
    return (
      <article>
        <h1>Add a course to your account</h1>
        <p>{reason} If you need help, <Link href="/contact">contact us</Link>.</p>
        <p>
          <Link href={memberRoutes.dashboard()}>Go to your courses</Link>
        </p>
      </article>
    );
  }

  const courses = (await fetchCourses<CourseOutline[]>(PUBLIC_COURSES_BY_ID_QUERY, { ids: preview.course_keys })) ?? [];
  const titles = preview.course_keys.map((key) => courses.find((c) => c._id === key)?.title ?? key);

  return (
    <article>
      <h1>Add a course to your account</h1>
      {query.error === "claim" && <p role="alert">We couldn’t add the course. The link may have been used already.</p>}
      <p>
        You’re signed in as {viewer.email ?? "this account"}. Add the following to this account?
      </p>
      <ul>
        {titles.map((title) => (
          <li key={title}>{title}</li>
        ))}
      </ul>
      <form action={confirmClaim}>
        <input type="hidden" name="token" value={token} />
        <button type="submit">Add to my account</button>
      </form>
    </article>
  );
}
