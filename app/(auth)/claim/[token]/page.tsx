import { notFound } from "next/navigation";
import { AuthHeading, AuthLinks } from "@/components/auth/auth-parts";
import { SubmitButton } from "@/components/auth/submit-button";
import { StatusBlock } from "@/components/members/auth-status";
import { signOut } from "@/lib/auth/actions";
import { fetchCourses } from "@/lib/courses/fetch";
import { PUBLIC_COURSES_BY_ID_QUERY } from "@/lib/courses/queries";
import type { CourseOutline } from "@/lib/courses/types";
import { requireMember } from "@/lib/members/guards";
import { CLAIM_COPY } from "@/lib/members/member-copy";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";
import { confirmClaim } from "./actions";
import { isClaimToken } from "./token";

export const metadata = privateMetadata(CLAIM_COPY.title);

const ERROR_LINKS = [
  { href: memberRoutes.dashboard(), label: CLAIM_COPY.goToCourses },
  { href: "/contact", label: CLAIM_COPY.contact },
];

/**
 * "Paid with a different email" claim link (design-spec 6.2). Signed-out
 * visitors sign in first and come back. claim_preview shows what will be
 * added; nothing changes until the member confirms (claim_with_token,
 * single use, expiring). Success lands on the dashboard's "claimed" notice.
 */
export default async function ClaimPage({ params, searchParams }: PageProps<"/claim/[token]">) {
  const { token } = await params;
  if (!isClaimToken(token)) notFound();
  const { supabase, viewer } = await requireMember(memberRoutes.claim(token));
  const query = await searchParams;

  const { data, error } = await supabase.rpc("claim_preview", { p_token: token });
  const preview = error ? null : (data?.[0] ?? null);

  if (!preview || preview.status !== "valid") {
    const reason = preview?.status === "used" ? CLAIM_COPY.used : preview?.status === "expired" ? CLAIM_COPY.expired : CLAIM_COPY.invalid;
    return (
      <>
        <AuthHeading title={CLAIM_COPY.title} />
        <div className="mt-6">
          <StatusBlock kind="alert">{reason}</StatusBlock>
        </div>
        <AuthLinks links={ERROR_LINKS} />
      </>
    );
  }

  const courses = (await fetchCourses<CourseOutline[]>(PUBLIC_COURSES_BY_ID_QUERY, { ids: preview.course_keys })) ?? [];
  const titles = preview.course_keys.map((key) => courses.find((c) => c._id === key)?.title ?? key);

  return (
    <>
      <AuthHeading title={CLAIM_COPY.title} />
      {query.error === "claim" && (
        <div className="mt-6">
          <StatusBlock kind="alert">{CLAIM_COPY.confirmError}</StatusBlock>
        </div>
      )}
      <div className="mt-8 border-t-2 border-(--m-primary) bg-(--m-surface) p-5">
        <p>
          {CLAIM_COPY.signedInAs}
          <strong>{viewer.email ?? ""}</strong>
          {CLAIM_COPY.question}
        </p>
        <ul className="mt-4 flex flex-col gap-2">
          {titles.map((title) => (
            <li key={title} className="font-serif text-[1.125rem] font-semibold">
              {title}
            </li>
          ))}
        </ul>
      </div>
      <form action={confirmClaim} className="mt-6">
        <input type="hidden" name="token" value={token} />
        <SubmitButton pendingLabel={CLAIM_COPY.button}>{CLAIM_COPY.button}</SubmitButton>
      </form>
      <form action={signOut} className="mt-4">
        <button type="submit" className="flex min-h-12 cursor-pointer items-center font-semibold text-(--m-primary) hover:underline">
          {CLAIM_COPY.notYou}
        </button>
      </form>
    </>
  );
}
