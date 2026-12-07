-- =============================================================================
-- Members area, part 2: purchases and course access
--   customers        Stripe customer <-> user (server-written)
--   orders           one row per Stripe Checkout Session (server-written)
--   entitlements     who may open which course (server/admin-written)
--   claim_tokens     hashed, expiring, single-use claim links
--   stripe_events    webhook idempotency + processing status (no payloads)
--   outbox           side-effect jobs (email, Mailchimp, GA4) with retries
--   analytics_sent   GA4 Measurement Protocol dedupe keys
--   access_audit_log append-only log of every entitlement change
--   has_course_access(course_key)  THE access check used by the Next.js server
--
-- Members can READ their own customers/orders/entitlements rows. Nobody but
-- service_role (Stripe webhook, cron) writes them, except admins through the
-- admin_* functions in part 4. Data loss: none (new objects only).
-- =============================================================================

-- Shared formats (inline CHECKs, no helper functions, so constraint checks
-- never depend on function privileges):
--   email      lower(btrim(...)), one "@", max 254 chars
--   course key Sanity published document _id: [A-Za-z0-9][A-Za-z0-9._-]{0,127},
--              never a draft/version id ("drafts." / "versions." prefix)

-- -----------------------------------------------------------------------------
-- customers
-- -----------------------------------------------------------------------------
create table public.customers (
  user_id            uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text not null unique check (stripe_customer_id ~ '^cus_[A-Za-z0-9]+$'),
  created_at         timestamptz not null default now()
);
comment on table public.customers is
  'Stripe customer for a member (used for the Customer Portal). Written by the server only.';

-- -----------------------------------------------------------------------------
-- orders
-- -----------------------------------------------------------------------------
create table public.orders (
  id                   uuid primary key default gen_random_uuid(),
  checkout_session_id  text not null unique check (checkout_session_id ~ '^cs_[A-Za-z0-9_]+$'),
  payment_intent_id    text unique check (payment_intent_id ~ '^pi_[A-Za-z0-9]+$'),
  subscription_id      text unique check (subscription_id ~ '^sub_[A-Za-z0-9]+$'),
  stripe_customer_id   text check (stripe_customer_id ~ '^cus_[A-Za-z0-9]+$'),
  user_id              uuid references auth.users (id) on delete set null,
  email                text not null check (
                         email = lower(btrim(email)) and char_length(email) <= 254
                         and email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  mode                 text not null check (mode in ('payment', 'subscription')),
  status               text not null default 'pending' check (status in (
                         'pending', 'paid', 'failed', 'refunded', 'partially_refunded',
                         'disputed', 'canceled')),
  amount_total         bigint not null check (amount_total >= 0),       -- minor units (cents)
  amount_refunded      bigint not null default 0 check (amount_refunded >= 0),
  currency             text not null check (currency ~ '^[a-z]{3}$'),
  -- subscriptions / payment plans (mirrored from Stripe, never from the client)
  plan_installments    smallint check (plan_installments between 2 and 36),
  installments_paid    smallint not null default 0 check (installments_paid >= 0),
  subscription_status  text check (subscription_status in (
                         'incomplete', 'incomplete_expired', 'trialing', 'active',
                         'past_due', 'canceled', 'unpaid', 'paused')),
  current_period_end   timestamptz,
  cancel_at_period_end boolean not null default false,
  dispute_status       text check (dispute_status in ('open', 'won', 'lost')),
  paid_at              timestamptz,
  refunded_at          timestamptz,
  disputed_at          timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  constraint orders_plan_is_subscription check (plan_installments is null or mode = 'subscription'),
  constraint orders_subscription_mode check (subscription_id is null or mode = 'subscription')
);
comment on table public.orders is
  'One row per Stripe Checkout Session. Written only by the verified Stripe webhook (service role).';
comment on column public.orders.email is 'Purchase email from Checkout, normalized lower(trim()).';

create index orders_user_id_idx on public.orders (user_id) where user_id is not null;
create index orders_unclaimed_email_idx on public.orders (email) where user_id is null;
create index orders_status_created_idx on public.orders (status, created_at desc);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- entitlements
--   active   : user_id set, revoked_at null, expires_at null or in the future
--   pending  : user_id null, email set (bought before having an account)
--   revoked  : revoked_at + revoke_reason set (refund, dispute, admin, ...)
-- -----------------------------------------------------------------------------
create table public.entitlements (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users (id) on delete cascade,
  email         text check (
                  email is null or (
                    email = lower(btrim(email)) and char_length(email) <= 254
                    and email ~ '^[^@[:space:]]+@[^@[:space:]]+$')),
  course_key    text not null check (
                  course_key ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$'
                  and course_key !~ '^(drafts|versions)\.'),
  source        text not null check (source in ('purchase', 'admin_grant', 'comp')),
  order_id      uuid references public.orders (id) on delete restrict,
  granted_at    timestamptz not null default now(),
  granted_by    uuid references auth.users (id) on delete set null,   -- admin who granted
  claimed_at    timestamptz,                                          -- pending -> user
  expires_at    timestamptz,                                          -- null = no end date
  revoked_at    timestamptz,
  revoke_reason text check (revoke_reason in (
                  'refunded', 'disputed', 'subscription_ended', 'payment_failed', 'admin')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint entitlements_has_holder    check (user_id is not null or email is not null),
  constraint entitlements_purchase_order check ((source = 'purchase') = (order_id is not null)),
  constraint entitlements_revoke_pair    check ((revoked_at is null) = (revoke_reason is null))
);
comment on table public.entitlements is
  'Course access. course_key = Sanity course _id. Written by the webhook (service role) and admin_* functions only.';

-- one entitlement per purchased course per order (webhook upserts on this)
create unique index entitlements_order_course_uidx
  on public.entitlements (order_id, course_key) where order_id is not null;
-- at most one live manual grant per user/email and course
create unique index entitlements_manual_user_course_uidx
  on public.entitlements (user_id, course_key)
  where order_id is null and revoked_at is null and user_id is not null;
create unique index entitlements_manual_email_course_uidx
  on public.entitlements (email, course_key)
  where order_id is null and revoked_at is null and user_id is null;
-- the access check
create index entitlements_access_idx
  on public.entitlements (user_id, course_key) where revoked_at is null;
-- auto-claim by email
create index entitlements_pending_email_idx
  on public.entitlements (email) where user_id is null;
create index entitlements_order_id_idx on public.entitlements (order_id);

create trigger entitlements_set_updated_at
  before update on public.entitlements
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- claim_tokens: only the SHA-256 of the token is stored.
-- -----------------------------------------------------------------------------
create table public.claim_tokens (
  id          uuid primary key default gen_random_uuid(),
  token_hash  bytea not null unique check (octet_length(token_hash) = 32),
  order_id    uuid not null references public.orders (id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  used_at     timestamptz,
  used_by     uuid references auth.users (id) on delete set null,
  constraint claim_tokens_expiry check (
    expires_at > created_at and expires_at <= created_at + interval '30 days')
);
comment on table public.claim_tokens is
  'Single-use links that let the holder of a purchase email attach that order to their signed-in account.';
create index claim_tokens_order_id_idx on public.claim_tokens (order_id);

-- -----------------------------------------------------------------------------
-- stripe_events: idempotency. No payloads (they contain personal data).
-- -----------------------------------------------------------------------------
create table public.stripe_events (
  id           text primary key check (id ~ '^evt_[A-Za-z0-9]+$'),
  type         text not null check (char_length(type) <= 100),
  object_id    text check (char_length(object_id) <= 255),
  livemode     boolean not null default false,
  status       text not null default 'received'
               check (status in ('received', 'processed', 'ignored', 'failed')),
  attempts     integer not null default 1 check (attempts >= 1),
  error_code   text check (char_length(error_code) <= 200),
  received_at  timestamptz not null default now(),
  processed_at timestamptz,
  updated_at   timestamptz not null default now()
);
create index stripe_events_unfinished_idx
  on public.stripe_events (received_at) where status in ('received', 'failed');

create trigger stripe_events_set_updated_at
  before update on public.stripe_events
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- outbox: side effects after the access change commits. Never store tokens
-- or email bodies here; jobs reference the order and rebuild what they need.
-- -----------------------------------------------------------------------------
create table public.outbox (
  id          bigint generated always as identity primary key,
  kind        text not null check (kind in (
                'email_access', 'email_payment_failed', 'mailchimp_tag',
                'ga4_purchase', 'ga4_refund', 'admin_flag')),
  ref         text not null check (char_length(ref) between 1 and 255),
  status      text not null default 'pending' check (status in ('pending', 'done', 'dead')),
  attempts    integer not null default 0 check (attempts >= 0),
  next_run_at timestamptz not null default now(),
  last_error  text check (char_length(last_error) <= 500),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint outbox_kind_ref_unique unique (kind, ref)
);
create index outbox_due_idx on public.outbox (next_run_at) where status = 'pending';

create trigger outbox_set_updated_at
  before update on public.outbox
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- analytics_sent (docs/analytics-plan.md): insert ... on conflict do nothing,
-- send to GA4 only if the insert happened.
-- -----------------------------------------------------------------------------
create table public.analytics_sent (
  event_key text primary key check (char_length(event_key) between 3 and 200),
  sent_at   timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- access_audit_log: written by a trigger on entitlements. Append-only.
-- No foreign keys, so the history survives account deletion.
-- -----------------------------------------------------------------------------
create table public.access_audit_log (
  id             bigint generated always as identity primary key,
  created_at     timestamptz not null default now(),
  actor_id       uuid,                 -- null = system (webhook, auth trigger)
  action         text not null check (action in (
                   'grant', 'revoke', 'restore', 'claim', 'reassign', 'expiry_change')),
  entitlement_id uuid not null,
  target_user_id uuid,
  course_key     text not null,
  reason         text,
  note           text check (char_length(note) <= 500)
);
create index access_audit_log_entitlement_idx on public.access_audit_log (entitlement_id);
create index access_audit_log_created_idx on public.access_audit_log (created_at desc);

create or replace function private.audit_entitlement_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_action text;
begin
  if tg_op = 'INSERT' then
    v_action := 'grant';
  elsif old.revoked_at is null and new.revoked_at is not null then
    v_action := 'revoke';
  elsif old.revoked_at is not null and new.revoked_at is null then
    v_action := 'restore';
  elsif old.user_id is null and new.user_id is not null then
    v_action := 'claim';
  elsif old.user_id is distinct from new.user_id then
    v_action := 'reassign';
  elsif old.expires_at is distinct from new.expires_at then
    v_action := 'expiry_change';
  else
    return new;
  end if;

  insert into public.access_audit_log
    (actor_id, action, entitlement_id, target_user_id, course_key, reason, note)
  values (
    (select auth.uid()), v_action, new.id, new.user_id, new.course_key,
    case when v_action = 'revoke' then new.revoke_reason
         when v_action = 'grant' then new.source end,
    left(nullif(current_setting('app.audit_note', true), ''), 500)
  );
  return new;
end;
$$;
revoke all on function private.audit_entitlement_change() from public;

create trigger entitlements_audit
  after insert or update on public.entitlements
  for each row execute function private.audit_entitlement_change();

-- -----------------------------------------------------------------------------
-- THE access check. Call it from the Next.js server with the MEMBER'S session
-- (cookie-based server client), before reading paid Sanity content, signing a
-- Mux token or signing a download URL. Admins can open every course (preview).
-- With the service-role client auth.uid() is null, so it returns false.
-- -----------------------------------------------------------------------------
create or replace function public.has_course_access(p_course_key text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null and (
    exists (
      select 1
      from public.entitlements e
      where e.user_id = (select auth.uid())
        and e.course_key = p_course_key
        and e.revoked_at is null
        and (e.expires_at is null or e.expires_at > now())
    )
    or (select public.is_admin())
  );
$$;
comment on function public.has_course_access(text) is
  'True when the calling member has a live entitlement for the Sanity course _id, or is an admin.';

-- Members' live courses (for the dashboard). security_invoker so RLS applies.
create view public.my_courses
with (security_invoker = true)
as
  select e.course_key, e.source, e.granted_at, e.expires_at
  from public.entitlements e
  where e.user_id = (select auth.uid())
    and e.revoked_at is null
    and (e.expires_at is null or e.expires_at > now());
comment on view public.my_courses is 'Live course entitlements of the signed-in member.';

-- -----------------------------------------------------------------------------
-- RLS, grants, policies
-- -----------------------------------------------------------------------------
alter table public.customers        enable row level security;
alter table public.orders           enable row level security;
alter table public.entitlements     enable row level security;
alter table public.claim_tokens     enable row level security;
alter table public.stripe_events    enable row level security;
alter table public.outbox           enable row level security;
alter table public.analytics_sent   enable row level security;
alter table public.access_audit_log enable row level security;

revoke all on table
  public.customers, public.orders, public.entitlements, public.claim_tokens,
  public.stripe_events, public.outbox, public.analytics_sent, public.access_audit_log,
  public.my_courses
  from anon, authenticated, service_role;

-- members: read only (rows filtered by policies below)
grant select on table public.customers, public.orders, public.entitlements to authenticated;
grant select on table public.my_courses to authenticated;
-- admins read these through policies; members get no rows
grant select on table public.stripe_events, public.outbox, public.access_audit_log to authenticated;
-- claim_tokens and analytics_sent: no access at all for anon/authenticated

-- server (secret / service-role key)
grant select, insert, update, delete on table
  public.customers, public.orders, public.entitlements, public.claim_tokens,
  public.stripe_events, public.outbox, public.analytics_sent
  to service_role;
grant select on table public.my_courses to service_role;
grant select, insert on table public.access_audit_log to service_role;  -- append-only

create policy "customers: owner or admin can read"
  on public.customers for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "orders: owner or admin can read"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "entitlements: owner or admin can read"
  on public.entitlements for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "stripe_events: admin can read"
  on public.stripe_events for select to authenticated
  using ((select public.is_admin()));

create policy "outbox: admin can read"
  on public.outbox for select to authenticated
  using ((select public.is_admin()));

create policy "access_audit_log: admin can read"
  on public.access_audit_log for select to authenticated
  using ((select public.is_admin()));

-- No insert/update/delete policies for authenticated on any table above:
-- RLS denies them, and the table grants do not allow them either.

revoke execute on function public.has_course_access(text) from public, anon;
grant execute on function public.has_course_access(text) to authenticated, service_role;
