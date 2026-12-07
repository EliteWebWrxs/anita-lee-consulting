import Link from "next/link";
import { SubmitButton } from "@/components/auth/submit-button";
import { AuthStatus, StatusBlock } from "@/components/members/auth-status";
import { MemberTopBar } from "@/components/members/member-top-bar";
import { TextSizeControl, ThemeControl } from "@/components/members/theme-control";
import { signOut } from "@/lib/auth/actions";
import { requireMember } from "@/lib/members/guards";
import { LESSON_COPY } from "@/lib/members/lesson-copy";
import { ACCOUNT_COPY, ORDER_STATUS_LABELS } from "@/lib/members/member-copy";
import { readMemberPrefs } from "@/lib/members/prefs-server";
import { memberRoutes } from "@/lib/routes";
import { privateMetadata } from "@/lib/seo/metadata";
import { openBillingPortal, updateDisplayName } from "./actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata = privateMetadata(ACCOUNT_COPY.title);

const money = (cents: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
const dateFormat: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" };

/** Account (docs/design-spec.md 6.6): stacked --m-surface sections, 24 px apart. */
export default async function AccountPage({ searchParams }: PageProps<"/members/account">) {
  const { supabase, viewer } = await requireMember(memberRoutes.account());
  const query = await searchParams;

  const [{ data: profile }, { data: orders }, prefs] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", viewer.userId).maybeSingle(),
    supabase.from("orders").select("id, status, amount_total, currency, created_at").order("created_at", { ascending: false }),
    readMemberPrefs(),
  ]);

  return (
    <>
      <MemberTopBar />
      <div className="px-6 pt-6 pb-10 lg:px-0 lg:pt-12">
        <h1 className="font-serif text-[1.75rem] leading-tight font-semibold">{ACCOUNT_COPY.title}</h1>
        <AuthStatus notice={query.notice} />

        <div className="mt-6 flex flex-col gap-6">
          <Section id="account-email" heading={ACCOUNT_COPY.email.heading}>
            <p className="break-all">{viewer.email}</p>
          </Section>

          <Section id="account-name" heading={ACCOUNT_COPY.name.heading}>
            {query.notice === "profile-saved" && <StatusBlock kind="status">{ACCOUNT_COPY.name.saved}</StatusBlock>}
            {query.notice === "profile-error" && <StatusBlock kind="alert">{ACCOUNT_COPY.name.failed}</StatusBlock>}
            <form action={updateDisplayName} className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="min-w-0 flex-1">
                <Label htmlFor="displayName">
                  {ACCOUNT_COPY.name.label}
                </Label>
                <Input id="displayName" name="displayName" maxLength={80} defaultValue={profile?.display_name ?? ""} autoComplete="name" className="mt-3" />
              </div>
              <SubmitButton variant="secondary" pendingLabel={LESSON_COPY.saving} className="w-full sm:w-auto">
                {ACCOUNT_COPY.name.save}
              </SubmitButton>
            </form>
          </Section>

          <Section id="account-signin" heading={ACCOUNT_COPY.signInMethod.heading}>
            <p>{ACCOUNT_COPY.signInMethod.code}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-2">
              <span>{ACCOUNT_COPY.signInMethod.password}:</span>
              <Link href={memberRoutes.resetPasswordUpdate()} className="flex min-h-12 items-center font-semibold text-(--m-primary) hover:underline">
                {ACCOUNT_COPY.signInMethod.setPassword}
              </Link>
            </p>
          </Section>

          <Section id="account-display" heading={ACCOUNT_COPY.appearance}>
            <ThemeControl initial={prefs.theme} legend={ACCOUNT_COPY.appearance} hideLegend />
          </Section>

          <Section id="account-text-size" heading={ACCOUNT_COPY.textSize}>
            <TextSizeControl initial={prefs.textSize} legend={ACCOUNT_COPY.textSize} hideLegend />
          </Section>

          <Section id="account-purchases" heading={ACCOUNT_COPY.purchases.heading}>
            {orders && orders.length > 0 ? (
              <ul className="border-t border-(--m-line)">
                {orders.map((order) => (
                  <li key={order.id} className="flex min-h-12 flex-wrap items-center gap-x-4 border-b border-(--m-line) py-2">
                    <time dateTime={order.created_at} className="min-w-0 flex-1">
                      {new Date(order.created_at).toLocaleDateString("en-US", dateFormat)}
                    </time>
                    <span className="font-semibold tabular-nums">{money(order.amount_total, order.currency)}</span>
                    <span className="text-small text-(--m-text-muted)">{ORDER_STATUS_LABELS[order.status]}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{ACCOUNT_COPY.purchases.none}</p>
            )}
            {query.notice === "billing-none" && (
              <div className="mt-4">
                <StatusBlock kind="status">{ACCOUNT_COPY.purchases.none}</StatusBlock>
              </div>
            )}
            {query.notice === "billing-unavailable" && (
              <div className="mt-4">
                <StatusBlock kind="alert">{ACCOUNT_COPY.purchases.unavailable}</StatusBlock>
              </div>
            )}
            <form action={openBillingPortal} className="mt-4">
              <SubmitButton variant="secondary" pendingLabel={ACCOUNT_COPY.purchases.opening}>
                {ACCOUNT_COPY.purchases.portal}
              </SubmitButton>
            </form>
          </Section>

          <Section id="account-help" heading={ACCOUNT_COPY.help.heading}>
            <p>
              {ACCOUNT_COPY.help.lead}
              <a href={`mailto:${ACCOUNT_COPY.help.email}`} className="inline-link">
                {ACCOUNT_COPY.help.email}
              </a>
              .
            </p>
          </Section>

          <form action={signOut}>
            <SubmitButton variant="secondary" pendingLabel={ACCOUNT_COPY.signOut} className="w-full">
              {ACCOUNT_COPY.signOut}
            </SubmitButton>
          </form>
        </div>
      </div>
    </>
  );
}

function Section({ id, heading, children }: { id: string; heading: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="bg-(--m-surface) p-5">
      <h2 id={id} className="mb-3 font-serif text-[1.375rem] font-semibold">
        {heading}
      </h2>
      {children}
    </section>
  );
}
