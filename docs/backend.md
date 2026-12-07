# Backend: Supabase for member accounts, purchases, course access and progress

Status: foundation step 3. Migrations, tests and seed written and run locally (see "Verification"). Nothing has been pushed to any hosted project.

## 1. Do we need a database?

For the marketing site, no: Sanity is enough. For the member area, yes. Purchases, per-member access, revocation, claims and progress are relational, per-user and security-sensitive, and none of that belongs in a CMS. Supabase is limited to that:

| Lives in Supabase | Lives in Sanity | Lives in Stripe |
|---|---|---|
| auth users, profiles, admins | courses, modules, lessons (private `courses` dataset) | products, prices, payments, refunds, disputes, subscriptions |
| orders (mirror of Checkout Sessions), entitlements, claim tokens | course `stripePriceId` (which price unlocks which course) | receipts, Customer Portal |
| lesson progress, resume pointer | lesson text, Mux video ids, downloads | |
| webhook idempotency, outbox, analytics dedupe, access audit log | | |

**Course and lesson keys.** Supabase references Sanity by the **published document `_id`** (`course_key`, `lesson_key`), not the slug. Slugs change (with a redirect) and `_id`s don't. Constraints reject `drafts.` and `versions.` ids. A Sanity id like `course-practice-launch` or a UUID both pass the format `[A-Za-z0-9][A-Za-z0-9._-]{0,127}`.

**Deviation from integrations.md.** That doc asked for a `products` table (price -> courses). It is **not** created. The Sanity `course` document already stores `stripePriceId`, so a second mapping in Supabase would be a second source of truth for Anita to keep in sync. The webhook resolves each paid line item's `price.id` with a server-side, published-perspective query on the courses dataset: `*[_type == "course" && stripePriceId in $priceIds]{_id}`. If a price matches no course, the handler returns 500 so Stripe retries (for up to 3 days) while Anita fixes the course. The order then shows as "paid, not granted" in admin.

## 2. Tables

All are in `public`, with RLS enabled. Grants are explicit (Supabase no longer auto-grants new tables to API roles, and older projects grant too much, so every migration revokes and then grants).

| Table | Purpose | Key columns / constraints |
|---|---|---|
| `profiles` | one row per user, created by the `auth.users` trigger | `id` -> auth.users (cascade), `display_name` (1-80 chars). Email stays in `auth.users` and is not copied. |
| `admins` | who may use /admin | `user_id` PK. **Managed with SQL only.** Not based on `user_metadata` (user-editable) or `app_metadata` (needs a token refresh to take effect or to be removed). |
| `customers` | Stripe customer <-> user, for the Billing Portal | `user_id` PK, `stripe_customer_id` unique `^cus_` |
| `orders` | one per Checkout Session | `checkout_session_id` unique, `payment_intent_id` unique, `subscription_id` unique, `user_id` null (set null on user delete), `email` normalized, `mode`, `status` (pending/paid/failed/refunded/partially_refunded/disputed/canceled), `amount_total`/`amount_refunded` (cents), `currency`, plan + subscription mirror (`plan_installments`, `installments_paid`, `subscription_status`, `current_period_end`, `cancel_at_period_end`), `dispute_status` |
| `entitlements` | access | `user_id` **null = pending**, `email` (normalized; used while pending), `course_key`, `source` (purchase/admin_grant/comp), `order_id` (required iff purchase), `granted_at`, `granted_by`, `claimed_at`, `expires_at` (null = no end), `revoked_at` + `revoke_reason` (refunded/disputed/subscription_ended/payment_failed/admin; set together or not at all). Unique `(order_id, course_key)`; one live manual grant per user or email and course. |
| `claim_tokens` | different-email claim links | `token_hash` bytea(32) unique (SHA-256 only), `order_id`, `expires_at` (at most 30 days, default 14), `used_at`, `used_by` |
| `stripe_events` | idempotency + status | `id` (`evt_`) PK, `type`, `object_id`, `status` received/processed/ignored/failed, `attempts`, `error_code`. **No payload** (it would hold personal data). |
| `outbox` | side effects after commit | `kind` (email_access, email_payment_failed, mailchimp_tag, ga4_purchase, ga4_refund, admin_flag), `ref`, `status`, `attempts`, `next_run_at`. Unique `(kind, ref)`. Never holds tokens or email bodies. |
| `analytics_sent` | GA4 MP dedupe (analytics-plan.md) | `event_key` PK, e.g. `purchase:pi_...`, `refund:re_...`, `course_enroll:<user>:<course>` |
| `access_audit_log` | every entitlement change | written by trigger: `actor_id` (null = system), `action` grant/revoke/restore/claim/reassign/expiry_change, `reason`, `note`. Append-only: no update/delete grant, even for service_role. No FKs, so history survives account deletion. |
| `lesson_progress` | per lesson | PK `(user_id, course_key, lesson_key)`, `started_at`, `completed_at`, `last_position_seconds` (0-86400), `updated_at` |
| `course_progress` | resume pointer | PK `(user_id, course_key)`, `last_lesson_key`, `last_opened_at`, `completed_at` |
| view `my_courses` | member's live courses | `security_invoker`, so RLS applies |

Email normalization is `lower(btrim())`, enforced by CHECK constraints (no citext needed). Gmail-style dot or plus stripping is deliberately **not** done, because it would attach purchases to an address the buyer didn't prove they own.

Indexes match the real queries: the access check `(user_id, course_key) where revoked_at is null`, pending claims `(email) where user_id is null`, `order_id`, unclaimed orders by email, outbox due rows, unfinished webhook events, and the audit log by entitlement and by time.

## 3. Access table

`svc` = service role (server only). `own` = rows where `user_id = auth.uid()`. Admin = row in `admins`, checked by `is_admin()`.

| Table | Signed out | Member | Admin (own session) | Service role |
|---|---|---|---|---|
| profiles | - | read own, update own `display_name` | read all | all |
| admins | - | - | read | all |
| customers, orders, entitlements | - | read own | read all | all |
| my_courses (view) | - | read own | read own | read |
| claim_tokens, analytics_sent | - | - | - | all |
| stripe_events, outbox | - | - | read | all |
| access_audit_log | - | - | read | read, insert |
| lesson_progress, course_progress | - | read own; insert/update own **only if `has_course_access(course_key)`**; no delete | read all | all |

Members never write purchases, entitlements, orders or admins. Admins change access only through the `admin_*` functions, which are audited.

## 4. Functions

Every function has `set search_path = ''`, explicit `revoke ... from public, anon` and minimal grants. `anon` can execute nothing.

| Function | Who | Kind | What |
|---|---|---|---|
| `has_course_access(course_key)` | authenticated, svc | definer | **The access check.** True if the caller has an entitlement that is not revoked and not expired, or is an admin (preview). Returns false with the service-role client because there is no `auth.uid()`. |
| `is_admin()` | authenticated, svc | definer | role check |
| `save_lesson_progress(course, lesson, position?, completed?, total_lessons?)` | authenticated | **invoker** (RLS applies) | upserts lesson + resume pointer. Completion is never undone. Returns `lesson_just_completed` / `course_just_completed` so GA4 events fire once. |
| `claim_pending_entitlements()` | authenticated | definer | attach pending access for **my confirmed** email |
| `claim_preview(token)`, `claim_with_token(token)` | authenticated | definer | claim link flow. Single use, expiring. Anonymous sessions are rejected. |
| `admin_grant_access`, `admin_revoke_access`, `admin_restore_access`, `admin_list_members` | authenticated (checked inside) | definer | admin view |
| `stripe_event_begin`, `stripe_event_finish` | svc only | invoker | idempotency |
| `fulfill_checkout(...)` | svc only | definer (reads auth.users) | grant / pending grant, in one transaction, plus outbox rows |
| `record_refund`, `record_dispute`, `sync_subscription` | svc only | invoker | revoke / mirror |
| `issue_claim_token(order_id, ttl)` | svc only | invoker | returns the token once and stores only its hash |
| trigger `on_auth_user_change` on `auth.users` | Supabase Auth | definer, `private` schema | profile row; auto-claim on confirmed email (sign-up, confirmation or email change). Errors are caught so sign-up is never blocked. |
| trigger `entitlements_audit` | - | definer, `private` | writes `access_audit_log` |

## 5. Flows and edge cases

**Webhook grant (service role only).** `/api/webhooks/stripe` verifies the signature on the raw body, then:
1. `stripe_event_begin(evt.id, type, object_id, livemode)`. If false, return 200 (duplicate already processed).
2. Re-fetch the object from Stripe (session with `line_items`, charge, subscription). Map line item price ids to course `_id`s through Sanity.
3. Call one function, `fulfill_checkout` / `record_refund` / `record_dispute` / `sync_subscription`. Each is a single transaction that also inserts outbox rows.
4. `stripe_event_finish(evt.id, 'processed' | 'ignored')`. If step 2 or 3 throws, call `finish(..., 'failed', code)` and return 500 so Stripe retries. A retry is processed again because `begin` returns true for received/failed events, and every function is idempotent.

**Identity resolution in `fulfill_checkout`, in order:** (1) `client_reference_id` (buyer was signed in), whatever email they typed; (2) a previous resolution on the same order; (3) a user whose **confirmed** email equals the purchase email; (4) otherwise **pending**: `user_id` null, email set.

| Case | Handling |
|---|---|
| Duplicate / retried webhook | `stripe_events` PK + `(order_id, course_key)` unique + `outbox (kind, ref)` unique. Grants and side effects happen once (tested). |
| Async payment (ACH) | `unpaid` creates a pending order with no access. `async_payment_succeeded` grants. `async_payment_failed` sets order `failed` and queues `email_payment_failed`. |
| Buyer with no account | Pending entitlement by normalized email. The `email_access` job sends a Supabase invite link (`auth.admin.generateLink({type:'invite'})`) plus a claim link. When the email is **confirmed** (invite accepted, sign-up confirmed, magic link), the `auth.users` trigger attaches everything pending for that email and links the Stripe customer. Unconfirmed accounts are never attached (tested). Also call `claim_pending_entitlements()` once in the auth callback as a backstop. |
| Paid with a different email (signed out) | Buyer owns account A but paid as B. The access email to B carries a claim link: `issue_claim_token(order_id)` returns a 43-char base64url token (244 random bits). Only its SHA-256 is stored; it expires in 14 days and works once. On `/claim?token=` the page calls `claim_preview` (shows "Add *Course X* to your account?"), then `claim_with_token` on confirm, which attaches the order's pending entitlements to the **signed-in** user. Signed-out users are sent to sign in and back. Re-use by the same user is idempotent; use by anyone else is rejected. Mint the token when the email is **sent** (outbox worker), so it never sits in a table in plaintext. |
| Paid with a different email (signed in) | Handled by `client_reference_id`. |
| Full refund | `record_refund(session, pi, email, currency, charge.amount, charge.amount_refunded)` uses the **cumulative** refunded amount. Full: order `refunded`, entitlements revoked `refunded`. The handler finds the session with `checkout.sessions.list({payment_intent})`. |
| Partial refund | Order `partially_refunded`, access **kept**, `admin_flag` queued. [NEEDED: Anita's refund policy] |
| Out of order (refund before completed) | `record_refund` creates the order row as `refunded`, so the late `fulfill_checkout` returns `granted:false`. **Revocation wins** (tested). |
| Dispute | `open`: order `disputed`, access revoked `disputed`. `lost`: stays revoked. `won`: order back to `paid`, access **not** auto-restored; flagged so Anita can restore from admin. |
| Subscription (if ever used) | `fulfill_checkout(..., p_access_until = current_period_end + grace)`. `sync_subscription` on `customer.subscription.updated/deleted` and `invoice.paid`: active/trialing/past_due sets `expires_at = period_end + grace` (default 7 days [NEEDED: Anita]); **cancel at period end** sets `expires_at = period_end` with no grace; canceled/incomplete_expired revokes `subscription_ended`; unpaid revokes `payment_failed`. Only those two lapse reasons are auto-restored on reactivation. Refund, dispute and admin revocations never are. |
| Payment plan | `plan_installments = N`. Once `installments_paid >= N`, `expires_at = null` (lifetime), and the schedule's final cancel does **not** revoke (tested). Canceled mid-plan revokes. A missed installment lapses at `period_end + grace`. |
| Subscription refunds | Refunds of later invoices have no Checkout Session. The handler marks the event `ignored` and queues `admin_flag`. Anita revokes in admin if her policy says so. |
| Admin grant / revoke | `admin_grant_access(course, user_id \| email, 'admin_grant' \| 'comp', note)`. An email with no confirmed account becomes a pending grant and is auto-claimed on sign-up. `admin_revoke_access` / `admin_restore_access` take a note. Every change is in `access_audit_log` with the actor. "Reassign" = revoke + grant (both logged). |
| Account deletion | Cascades profile, customer link, entitlements and progress. Orders keep the purchase email with `user_id` null (accounting). [legal: confirm retention or anonymize email on deletion requests] |

**Success page.** It never writes. The server (service-role client) reads `orders.status` + whether entitlements exist for `checkout_session_id` and returns only a status word to the polling page.

**Reconciliation ("paid, not granted").** Admin query:
```sql
select o.* from orders o
where o.status = 'paid' and o.created_at < now() - interval '10 minutes'
  and not exists (select 1 from entitlements e where e.order_id = o.id);
```
plus `stripe_events where status in ('received','failed') and received_at < now() - interval '10 minutes'`.

## 6. How the Next.js server checks access

One rule: **every** paid read goes through `has_course_access` with the **member's own session** (the cookie-based server client and publishable key), on the server, immediately before:
- fetching lesson body / video id / download refs from the private Sanity dataset,
- signing a Mux playback JWT,
- streaming a download (or creating a signed Storage URL).

```ts
// server-only. `supabase` = createServerClient<Database>(...) bound to cookies.
const { data: { user } } = await supabase.auth.getUser();        // verifies the JWT
if (!user) redirect(`/login?next=${encodeURIComponent(path)}`);
const { data: allowed, error } = await supabase.rpc("has_course_access", { p_course_key: course._id });
if (error || !allowed) notFound();      // or a "not enrolled" page; fail closed
// ...only now query Sanity for lesson.body / video / downloads, sign Mux token
```
Also check in the server code that the lesson `_id` belongs to the course's curriculum (Sanity query). The database can't know that.

Typed queries for the frontend (types in `supabase/types/database.types.ts`, compiled against `@supabase/supabase-js` 2.120):
```ts
await supabase.from("my_courses").select("course_key, granted_at, expires_at");              // dashboard
await supabase.from("course_progress").select("last_lesson_key").eq("course_key", id).maybeSingle(); // resume
await supabase.from("lesson_progress").select("lesson_key, completed_at, last_position_seconds").eq("course_key", id);
const { data } = await supabase.rpc("save_lesson_progress", {
  p_course_key: id, p_lesson_key: lessonId, p_position_seconds: 312, p_completed: false, p_total_lessons: 12 });
// data[0].lesson_just_completed / course_just_completed -> fire GA4 once
await supabase.rpc("claim_pending_entitlements");              // in the auth callback
await supabase.rpc("claim_preview", { p_token }); await supabase.rpc("claim_with_token", { p_token });
await supabase.from("orders").select("status, amount_total, currency, created_at");          // account page
```
Service-role client (webhook, outbox worker, success-page status only): `createClient<Database>(url, SUPABASE_SECRET_KEY, { auth: { persistSession: false } })` in a `server-only` module. **Never** import it from a client component, and never in a `NEXT_PUBLIC_` variable.

## 7. Admin view: recommendation

**Build a small `/admin` route in the app**, not the Supabase dashboard. Dashboard access gives Anita the whole database (SQL editor, delete buttons, secret keys), which is risky and confusing. The admin route needs:
- `app/admin/layout.tsx`: server-side `auth.getUser()` + `rpc('is_admin')`. If not admin, `notFound()`. `noindex`, excluded from the sitemap.
- Pages: members (`admin_list_members` with search), member detail (their entitlements and orders via RLS admin read), grant/revoke/restore forms (server actions calling the `admin_*` RPCs **with the admin's session**, so the database enforces the role again), "needs attention" (outbox `admin_flag`, dead outbox jobs, the reconciliation query above), audit log.
- Every server action re-checks `is_admin` (the RPCs do too), and validates `course_key` against Sanity before granting.
- Recommended: require MFA (TOTP) for admins. Once Anita has enrolled, `is_admin()` can additionally require `auth.jwt()->>'aal' = 'aal2'`. That is a one-line change, not made yet.

## 8. Paid downloads (PENDING approval)

Sanity file assets are served from a public CDN URL even in a private dataset. The lesson schema already plans **option A**:

- **A (no scope change, recommended for v1):** a server route checks `has_course_access`, then streams the Sanity file. The asset URL never reaches the browser, but anyone who obtains it (Studio users, logs) can share it, and large files pass through a Vercel function.
- **B (pending):** a **private Supabase Storage bucket** `course-downloads`, path `<course_key>/<lesson_key>/<file>`. The server checks access and calls `createSignedUrl(path, 60)` **with the member's session**. The bucket's SELECT policy re-checks `has_course_access`. Links expire in 60 s. Admin-only upload/update/delete. Trade-off: Anita uploads worksheets in /admin (or the dashboard), not in Sanity Studio, and Supabase's scope widens.

Option B is written and tested but kept out of `supabase/migrations/`: `supabase/pending/20261206000500_private_course_downloads.sql` + `supabase/pending/tests/05_private_downloads.test.sql` (see `supabase/pending/README.md` to adopt or drop).

## 9. Files

```
supabase/config.jsonc                     CLI 3.5 config (replaces config.toml). Auth: email confirmations ON,
                                          localhost redirect URLs, min password 10 + letters/digits, secure password change
supabase/migrations/20261206000100_members_foundation.sql     private schema, profiles, admins, is_admin
supabase/migrations/20261206000200_commerce_and_access.sql    customers, orders, entitlements, claim_tokens, stripe_events,
                                                              outbox, analytics_sent, audit log, has_course_access, my_courses
supabase/migrations/20261206000300_progress.sql               lesson_progress, course_progress, save_lesson_progress
supabase/migrations/20261206000400_webhook_claims_admin.sql   webhook, claim and admin functions, auth.users trigger
supabase/pending/...                                          private downloads bucket (pending approval)
supabase/seed.sql                                             LOCAL test data only (example.com users, cs_test_/pi_Test ids)
supabase/tests/0*_*.test.sql                                  pgTAP
supabase/types/database.types.ts                              hand-written types (regenerate when Docker works)
```

No migration drops or rewrites anything, so **none can lose data**. Deleting an auth user cascades to that user's access and progress by design.

## 10. Verification

- `supabase start` was tried once (CLI 3.5.0) and failed: the Docker daemon is unreachable. Nothing Docker-based ran: no `db reset`, no `test db`, no `gen types`.
- Fallback that ran: **PGlite 0.6.1 (Postgres 19, WASM) + the official `@electric-sql/pglite-pgtap` (pgTAP 1.3.5)**, installed in a scratch folder outside the repo. A stub stands in for what Supabase provides: roles `anon`/`authenticated`/`service_role` (bypassrls)/`supabase_auth_admin`, `auth.users`, `auth.identities`, and `auth.uid()`/`auth.jwt()`/`auth.role()` with Supabase's definitions, plus a minimal `storage`. Every migration, `seed.sql` and every test file ran unmodified. Tests switch roles with `set local role` + `request.jwt.claims`, as on Supabase.
- Ran twice: once with **legacy Supabase default privileges** (everything auto-granted to API roles) and once with **no default grants** (the 2026 default). Results were identical: 127/127 core assertions passed. With the pending bucket applied: 135/135. A mutation check (an RLS policy loosened to `using (true)`, an extra anon grant) made 7 assertions fail, confirming the tests detect regressions.
- Types: `database.types.ts` + sample queries type-check under `tsc --strict` against `@supabase/supabase-js` 2.120.
- Not covered by the fallback: Postgres 17 vs 19 differences, real GoTrue behaviour (invite/confirm flows), real Storage signed URLs, PostgREST error mapping. Re-run `npx supabase@latest db reset && npx supabase@latest test db` once Docker works.

## 11. Owner / developer to do by hand

1. Fix Docker, then locally: `npx supabase@latest start`, `npx supabase@latest db reset`, `npx supabase@latest test db`, `npx supabase@latest gen types typescript --local > supabase/types/database.types.ts`.
2. Apply to the **development** project yourself: `npx supabase@latest link --project-ref <dev-ref>` then `npx supabase@latest db push`. Never push the seed to a hosted project.
3. Hosted Auth settings (config.jsonc only affects local): **Confirm email ON** (auto-claim depends on it), anonymous sign-ins OFF, Site URL + redirect URLs, custom SMTP (Resend), and a raised email rate limit (integrations.md section 5).
4. Make Anita an admin (SQL editor, after she signs up): `insert into public.admins (user_id, note) select id, 'Owner' from auth.users where email = '<her email>';`
5. Env naming: `.env.example` (owned by the app) uses `SUPABASE_SERVICE_ROLE_KEY`, while integrations.md says `SUPABASE_SECRET_KEY`. Pick one. New projects issue `sb_secret_...` keys; either name works as long as it is server-only.
6. Decide: partial-refund policy, subscription/plan grace days, the downloads option (section 8), MFA for admins.
