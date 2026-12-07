-- =============================================================================
-- Members area, part 4: functions
--
-- A. Stripe webhook (service_role ONLY; each call is one transaction)
--      stripe_event_begin / stripe_event_finish   idempotency
--      fulfill_checkout                            grant or pending grant
--      record_refund / record_dispute              revoke (revocation wins)
--      sync_subscription                           subscription / payment plan
--      issue_claim_token                           claim link for the access email
-- B. Claims (signed-in members)
--      claim_pending_entitlements()   attach pending access for my CONFIRMED email
--      claim_preview(token) / claim_with_token(token)   different-email claim link
--      auth.users trigger: profile row + auto-claim when an email is confirmed
-- C. Admin (signed-in admins, checked inside each function)
--      admin_grant_access / admin_revoke_access / admin_restore_access
--      admin_list_members
--
-- Every function has a fixed empty search_path and explicit grants.
-- Data loss: none (functions and a trigger only).
-- =============================================================================

-- =============================================================================
-- A. Stripe webhook
-- =============================================================================

-- Returns true when the caller should process the event (new, or a previous
-- attempt did not finish). Returns false for processed/ignored duplicates.
create or replace function public.stripe_event_begin(
  p_event_id  text,
  p_type      text,
  p_object_id text default null,
  p_livemode  boolean default false
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_status text;
begin
  insert into public.stripe_events (id, type, object_id, livemode)
  values (p_event_id, p_type, p_object_id, p_livemode)
  on conflict (id) do nothing;
  if found then
    return true;
  end if;

  update public.stripe_events
     set attempts = attempts + 1
   where id = p_event_id and status in ('received', 'failed')
  returning status into v_status;
  return v_status is not null;
end;
$$;

create or replace function public.stripe_event_finish(
  p_event_id   text,
  p_status     text,
  p_error_code text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_status not in ('processed', 'ignored', 'failed') then
    raise exception 'Invalid event status' using errcode = '22023';
  end if;
  update public.stripe_events
     set status       = p_status,
         error_code   = left(p_error_code, 200),
         processed_at = case when p_status in ('processed', 'ignored') then now() end
   where id = p_event_id;
end;
$$;

-- Grant path for checkout.session.completed / async_payment_succeeded / _failed.
-- The caller passes values re-fetched from Stripe (session + line items), and
-- course keys resolved from the line items' price ids, never client input.
--   p_payment_status  session.payment_status: paid | unpaid | no_payment_required,
--                     or 'failed' for checkout.session.async_payment_failed
--   p_access_until    plain subscriptions: current_period_end + grace. null = no end.
create or replace function public.fulfill_checkout(
  p_checkout_session_id text,
  p_email               text,
  p_mode                text,
  p_payment_status      text,
  p_amount_total        bigint,
  p_currency            text,
  p_course_keys         text[],
  p_payment_intent_id   text default null,
  p_subscription_id     text default null,
  p_stripe_customer_id  text default null,
  p_client_reference_id text default null,
  p_plan_installments   smallint default null,
  p_access_until        timestamptz default null
)
returns jsonb
language plpgsql
-- definer: reads auth.users to match a confirmed email. EXECUTE is granted to
-- service_role only (see Grants at the end of this file).
security definer
set search_path = ''
as $$
declare
  v_email    text := lower(btrim(p_email));
  v_paid     boolean := p_payment_status in ('paid', 'no_payment_required');
  v_order    public.orders;
  v_user     uuid;
  v_key      text;
  v_new_keys text[] := '{}';
begin
  if p_payment_status is null
     or p_payment_status not in ('paid', 'unpaid', 'no_payment_required', 'failed') then
    raise exception 'Invalid payment status' using errcode = '22023';
  end if;
  if v_paid and coalesce(cardinality(p_course_keys), 0) = 0 then
    raise exception 'Paid order with no courses to grant' using errcode = '22023';
  end if;

  insert into public.orders as o (
    checkout_session_id, payment_intent_id, subscription_id, stripe_customer_id,
    email, mode, status, amount_total, currency, plan_installments, paid_at)
  values (
    p_checkout_session_id, p_payment_intent_id, p_subscription_id, p_stripe_customer_id,
    v_email, p_mode,
    case when v_paid then 'paid' when p_payment_status = 'failed' then 'failed' else 'pending' end,
    p_amount_total, lower(p_currency), p_plan_installments,
    case when v_paid then now() end)
  on conflict (checkout_session_id) do update set
    payment_intent_id  = coalesce(o.payment_intent_id, excluded.payment_intent_id),
    subscription_id    = coalesce(o.subscription_id, excluded.subscription_id),
    stripe_customer_id = coalesce(o.stripe_customer_id, excluded.stripe_customer_id),
    plan_installments  = coalesce(o.plan_installments, excluded.plan_installments),
    -- only pending (or failed -> paid) may move; refunded/disputed/paid never go back
    status = case
               when o.status = 'pending' then excluded.status
               when o.status = 'failed' and excluded.status = 'paid' then 'paid'
               else o.status
             end,
    paid_at = coalesce(o.paid_at, excluded.paid_at)
  returning * into v_order;

  if p_payment_status = 'failed' and v_order.status = 'failed' then
    insert into public.outbox (kind, ref) values ('email_payment_failed', v_order.id::text)
    on conflict (kind, ref) do nothing;
  end if;

  -- Revocation wins: a refund/dispute recorded earlier blocks the grant.
  if not v_paid or v_order.status not in ('paid', 'partially_refunded') then
    return jsonb_build_object(
      'order_id', v_order.id, 'status', v_order.status, 'granted', false,
      'user_id', v_order.user_id, 'pending', false, 'new_course_keys', '[]'::jsonb);
  end if;

  -- Identity: 1) signed-in buyer, 2) earlier resolution, 3) confirmed email match.
  if p_client_reference_id ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then
    select u.id into v_user from auth.users u where u.id = p_client_reference_id::uuid;
  end if;
  if v_user is null then
    v_user := v_order.user_id;
  end if;
  if v_user is null then
    select u.id into v_user
    from auth.users u
    where lower(u.email) = v_email
      and u.email_confirmed_at is not null
      and coalesce(u.is_anonymous, false) = false
    order by u.created_at
    limit 1;
  end if;

  if v_user is not null then
    update public.orders set user_id = v_user where id = v_order.id and user_id is null;
    if p_stripe_customer_id is not null then
      insert into public.customers (user_id, stripe_customer_id)
      values (v_user, p_stripe_customer_id)
      on conflict do nothing;
    end if;
  end if;

  foreach v_key in array p_course_keys loop
    insert into public.entitlements (user_id, email, course_key, source, order_id, expires_at, claimed_at)
    values (v_user, case when v_user is null then v_email end, v_key, 'purchase', v_order.id,
            p_access_until, null)
    on conflict (order_id, course_key) where order_id is not null do nothing;
    if found then
      v_new_keys := v_new_keys || v_key;
    elsif v_user is not null then
      update public.entitlements
         set user_id = v_user, claimed_at = now()
       where order_id = v_order.id and course_key = v_key and user_id is null;
    end if;
  end loop;

  if cardinality(v_new_keys) > 0 then
    insert into public.outbox (kind, ref) values
      ('email_access',  v_order.id::text),
      ('mailchimp_tag', v_order.id::text),
      ('ga4_purchase',  v_order.id::text)
    on conflict (kind, ref) do nothing;
  end if;

  return jsonb_build_object(
    'order_id', v_order.id, 'status', v_order.status, 'granted', true,
    'user_id', v_user, 'pending', v_user is null,
    'new_course_keys', to_jsonb(v_new_keys));
end;
$$;

-- charge.refunded. Pass the charge's amount and CUMULATIVE amount_refunded.
-- Full refund revokes; partial refund keeps access and flags it for Anita.
create or replace function public.record_refund(
  p_checkout_session_id text,
  p_payment_intent_id   text,
  p_email               text,
  p_currency            text,
  p_amount              bigint,
  p_amount_refunded     bigint
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_full    boolean;
  v_order   public.orders;
  v_revoked integer := 0;
begin
  if p_amount is null or p_amount < 0 or p_amount_refunded is null or p_amount_refunded <= 0 then
    raise exception 'Invalid refund amounts' using errcode = '22023';
  end if;
  v_full := p_amount_refunded >= p_amount;

  insert into public.orders as o (
    checkout_session_id, payment_intent_id, email, mode, status,
    amount_total, amount_refunded, currency, refunded_at)
  values (
    p_checkout_session_id, p_payment_intent_id, lower(btrim(p_email)), 'payment',
    case when v_full then 'refunded' else 'partially_refunded' end,
    p_amount, p_amount_refunded, lower(p_currency), case when v_full then now() end)
  on conflict (checkout_session_id) do update set
    payment_intent_id = coalesce(o.payment_intent_id, excluded.payment_intent_id),
    amount_refunded   = greatest(o.amount_refunded, excluded.amount_refunded),
    status = case
               when v_full then 'refunded'
               when o.status in ('refunded', 'disputed') then o.status
               else 'partially_refunded'
             end,
    refunded_at = case when v_full then coalesce(o.refunded_at, now()) else o.refunded_at end
  returning * into v_order;

  if v_full then
    update public.entitlements
       set revoked_at = now(), revoke_reason = 'refunded'
     where order_id = v_order.id and revoked_at is null;
    get diagnostics v_revoked = row_count;
  else
    insert into public.outbox (kind, ref) values ('admin_flag', 'partial_refund:' || v_order.id)
    on conflict (kind, ref) do nothing;
  end if;

  insert into public.outbox (kind, ref)
  values ('ga4_refund', v_order.id || ':' || p_amount_refunded)
  on conflict (kind, ref) do nothing;

  return jsonb_build_object('order_id', v_order.id, 'status', v_order.status,
                            'full_refund', v_full, 'revoked', v_revoked);
end;
$$;

-- charge.dispute.created ('open') and charge.dispute.closed ('won' | 'lost').
-- Open or lost: revoke. Won: flag for Anita; access is NOT auto-restored.
create or replace function public.record_dispute(
  p_checkout_session_id text,
  p_payment_intent_id   text,
  p_email               text,
  p_currency            text,
  p_amount              bigint,
  p_dispute_status      text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_order   public.orders;
  v_revoked integer := 0;
begin
  if p_dispute_status is null or p_dispute_status not in ('open', 'won', 'lost') then
    raise exception 'Invalid dispute status' using errcode = '22023';
  end if;

  insert into public.orders as o (
    checkout_session_id, payment_intent_id, email, mode, status,
    amount_total, currency, dispute_status, disputed_at)
  values (
    p_checkout_session_id, p_payment_intent_id, lower(btrim(p_email)), 'payment',
    case when p_dispute_status = 'won' then 'paid' else 'disputed' end,
    p_amount, lower(p_currency), p_dispute_status, now())
  on conflict (checkout_session_id) do update set
    payment_intent_id = coalesce(o.payment_intent_id, excluded.payment_intent_id),
    dispute_status    = excluded.dispute_status,
    disputed_at       = coalesce(o.disputed_at, now()),
    status = case
               when o.status = 'refunded' then o.status
               when p_dispute_status = 'won' and o.status = 'disputed' then 'paid'
               when p_dispute_status = 'won' then o.status
               else 'disputed'
             end
  returning * into v_order;

  if p_dispute_status in ('open', 'lost') then
    update public.entitlements
       set revoked_at = now(), revoke_reason = 'disputed'
     where order_id = v_order.id and revoked_at is null;
    get diagnostics v_revoked = row_count;
  end if;

  insert into public.outbox (kind, ref)
  values ('admin_flag', 'dispute_' || p_dispute_status || ':' || v_order.id)
  on conflict (kind, ref) do nothing;

  return jsonb_build_object('order_id', v_order.id, 'status', v_order.status,
                            'dispute_status', p_dispute_status, 'revoked', v_revoked);
end;
$$;

-- customer.subscription.updated / .deleted and invoice.paid.
-- Plain subscription: access until current_period_end (+ grace unless
-- cancel_at_period_end). Payment plan: once every installment is paid the
-- access has no end date, and the schedule ending does NOT revoke.
-- Only lapses (subscription_ended / payment_failed) are auto-restored;
-- refund, dispute and admin revocations never are.
create or replace function public.sync_subscription(
  p_subscription_id      text,
  p_status               text,
  p_current_period_end   timestamptz,
  p_cancel_at_period_end boolean default false,
  p_installments_paid    integer default null,
  p_grace_days           integer default 7
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_order     public.orders;
  v_plan_done boolean;
  v_until     timestamptz;
  v_changed   integer := 0;
begin
  if p_status is null or p_status not in (
       'incomplete', 'incomplete_expired', 'trialing', 'active',
       'past_due', 'canceled', 'unpaid', 'paused') then
    raise exception 'Invalid subscription status' using errcode = '22023';
  end if;
  if p_grace_days is null or p_grace_days not between 0 and 60 then
    raise exception 'Invalid grace days' using errcode = '22023';
  end if;

  update public.orders o
     set subscription_status  = p_status,
         current_period_end   = p_current_period_end,
         cancel_at_period_end = coalesce(p_cancel_at_period_end, false),
         installments_paid    = greatest(o.installments_paid, coalesce(p_installments_paid, 0))
   where o.subscription_id = p_subscription_id
  returning * into v_order;
  if not found then
    -- Checkout not processed yet; fulfill_checkout will set access later.
    return jsonb_build_object('found', false);
  end if;

  v_plan_done := v_order.plan_installments is not null
                 and v_order.installments_paid >= v_order.plan_installments;

  if v_plan_done or p_status in ('active', 'trialing', 'past_due') then
    v_until := case
                 when v_plan_done then null
                 when coalesce(p_cancel_at_period_end, false) then p_current_period_end
                 else p_current_period_end + make_interval(days => p_grace_days)
               end;
    update public.entitlements
       set expires_at    = v_until,
           revoked_at    = null,
           revoke_reason = null
     where order_id = v_order.id
       and (revoked_at is null or revoke_reason in ('subscription_ended', 'payment_failed'))
       and (expires_at is distinct from v_until or revoked_at is not null);
    get diagnostics v_changed = row_count;
  elsif p_status in ('canceled', 'unpaid', 'incomplete_expired') then
    update public.entitlements
       set revoked_at    = now(),
           revoke_reason = case when p_status = 'unpaid' then 'payment_failed'
                                else 'subscription_ended' end
     where order_id = v_order.id and revoked_at is null;
    get diagnostics v_changed = row_count;
  end if;
  -- 'incomplete' / 'paused': no change; expires_at lapses on its own.

  return jsonb_build_object('found', true, 'order_id', v_order.id,
                            'plan_complete', v_plan_done, 'changed', v_changed);
end;
$$;

-- Creates a single-use claim token for an order and returns it ONCE.
-- 32 bytes from two v4 UUIDs (244 random bits), base64url, 43 chars.
-- Only the SHA-256 is stored. Call it when SENDING the access email (outbox
-- worker), so the plaintext token never sits in a table.
create or replace function public.issue_claim_token(
  p_order_id uuid,
  p_ttl      interval default interval '14 days'
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_token text;
begin
  if p_ttl is null or p_ttl <= interval '0' or p_ttl > interval '30 days' then
    raise exception 'Invalid token lifetime' using errcode = '22023';
  end if;
  if not exists (select 1 from public.orders o where o.id = p_order_id) then
    raise exception 'Unknown order' using errcode = 'P0002';
  end if;
  v_token := rtrim(translate(encode(
               uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid()), 'base64'),
               '+/', '-_'), '=');
  insert into public.claim_tokens (token_hash, order_id, expires_at)
  values (sha256(convert_to(v_token, 'UTF8')), p_order_id, now() + p_ttl);
  return v_token;
end;
$$;

-- =============================================================================
-- B. Claims
-- =============================================================================

-- Attach every pending entitlement and unowned order for an email to a user.
-- Internal: callers must have verified that the user owns the email.
create or replace function private.attach_pending_by_email(p_user_id uuid, p_email text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(p_email));
  v_count integer := 0;
begin
  if p_user_id is null or v_email is null or v_email = '' then
    return 0;
  end if;

  update public.entitlements e
     set user_id = p_user_id, claimed_at = now()
   where e.user_id is null
     and e.email = v_email
     and (e.order_id is not null
          or not exists (
            select 1 from public.entitlements x
            where x.user_id = p_user_id and x.course_key = e.course_key
              and x.order_id is null and x.revoked_at is null));
  get diagnostics v_count = row_count;

  update public.orders set user_id = p_user_id
   where user_id is null and email = v_email;

  insert into public.customers (user_id, stripe_customer_id)
  select p_user_id, o.stripe_customer_id
  from public.orders o
  where o.user_id = p_user_id and o.stripe_customer_id is not null
  order by o.created_at
  limit 1
  on conflict do nothing;

  return v_count;
end;
$$;
revoke all on function private.attach_pending_by_email(uuid, text) from public;

-- auth.users trigger: profile row on sign-up; auto-claim when an email is
-- confirmed (sign-up confirmation, or a confirmed email change).
-- Never blocks sign-up: a claim failure is logged and retried by
-- claim_pending_entitlements() on the next sign-in.
create or replace function private.on_auth_user_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  end if;

  if new.email is not null
     and new.email_confirmed_at is not null
     and coalesce(new.is_anonymous, false) = false
     and (tg_op = 'INSERT'
          or old.email_confirmed_at is null
          or old.email is distinct from new.email) then
    begin
      perform private.attach_pending_by_email(new.id, new.email);
    exception when others then
      raise warning 'attach_pending_by_email failed for %: %', new.id, sqlstate;
    end;
  end if;
  return new;
end;
$$;
revoke all on function private.on_auth_user_change() from public;

create trigger on_auth_user_change
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute function private.on_auth_user_change();

-- Signed-in member: attach pending access for my confirmed email.
-- Call once in the auth callback / first members page load (cheap, idempotent).
create or replace function public.claim_pending_entitlements()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_email text;
begin
  if v_uid is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  select u.email into v_email
  from auth.users u
  where u.id = v_uid and u.email_confirmed_at is not null;
  if v_email is null then
    return 0;
  end if;
  return private.attach_pending_by_email(v_uid, v_email);
end;
$$;

-- What a claim link would add (for the confirmation screen). Does not consume.
create or replace function public.claim_preview(p_token text)
returns table (status text, course_keys text[], expires_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tok public.claim_tokens;
begin
  if auth.uid() is null then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  if p_token is null or p_token !~ '^[A-Za-z0-9_-]{43}$' then
    return query select 'invalid'::text, '{}'::text[], null::timestamptz;
    return;
  end if;
  select * into v_tok from public.claim_tokens t
  where t.token_hash = sha256(convert_to(p_token, 'UTF8'));
  if not found then
    return query select 'invalid'::text, '{}'::text[], null::timestamptz;
    return;
  end if;
  return query
    select case when v_tok.used_at is not null then 'used'
                when v_tok.expires_at <= now() then 'expired'
                else 'valid' end,
           coalesce((select array_agg(e.course_key order by e.course_key)
                     from public.entitlements e
                     where e.order_id = v_tok.order_id and e.user_id is null
                       and e.revoked_at is null), '{}'),
           v_tok.expires_at;
end;
$$;

-- Attach the order behind a claim link to the signed-in member. Single use.
create or replace function public.claim_with_token(p_token text)
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_tok  public.claim_tokens;
  v_keys text[];
begin
  if v_uid is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  if p_token is null or p_token !~ '^[A-Za-z0-9_-]{43}$' then
    raise exception 'This claim link is invalid or has expired' using errcode = 'P0001';
  end if;

  select * into v_tok from public.claim_tokens t
  where t.token_hash = sha256(convert_to(p_token, 'UTF8'))
  for update;
  if not found or v_tok.expires_at <= now() then
    raise exception 'This claim link is invalid or has expired' using errcode = 'P0001';
  end if;
  if v_tok.used_at is not null then
    if v_tok.used_by = v_uid then
      select coalesce(array_agg(e.course_key order by e.course_key), '{}') into v_keys
      from public.entitlements e where e.order_id = v_tok.order_id and e.user_id = v_uid;
      return v_keys;
    end if;
    raise exception 'This claim link has already been used' using errcode = 'P0001';
  end if;

  with claimed as (
    update public.entitlements e
       set user_id = v_uid, claimed_at = now()
     where e.order_id = v_tok.order_id and e.user_id is null
    returning e.course_key
  )
  select coalesce(array_agg(course_key order by course_key), '{}') into v_keys from claimed;

  update public.orders set user_id = v_uid where id = v_tok.order_id and user_id is null;

  insert into public.customers (user_id, stripe_customer_id)
  select v_uid, o.stripe_customer_id from public.orders o
  where o.id = v_tok.order_id and o.stripe_customer_id is not null
  on conflict do nothing;

  update public.claim_tokens set used_at = now(), used_by = v_uid where id = v_tok.id;
  return v_keys;
end;
$$;

-- =============================================================================
-- C. Admin (each function checks is_admin(); call with the admin's session,
--    not the service-role key, so the database enforces the role)
-- =============================================================================

create or replace function public.admin_grant_access(
  p_course_key text,
  p_user_id    uuid default null,
  p_email      text default null,
  p_source     text default 'admin_grant',
  p_note       text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user  uuid := p_user_id;
  v_email text := lower(btrim(p_email));
  v_id    uuid;
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  if p_source is null or p_source not in ('admin_grant', 'comp') then
    raise exception 'Source must be admin_grant or comp' using errcode = '22023';
  end if;
  if (p_user_id is null) = (p_email is null) then
    raise exception 'Give either a user id or an email' using errcode = '22023';
  end if;
  if p_note is not null and char_length(p_note) > 500 then
    raise exception 'Note too long' using errcode = '22023';
  end if;

  if v_user is not null then
    if not exists (select 1 from auth.users u where u.id = v_user) then
      raise exception 'Unknown user' using errcode = 'P0002';
    end if;
  else
    select u.id into v_user from auth.users u
    where lower(u.email) = v_email and u.email_confirmed_at is not null
    order by u.created_at limit 1;
  end if;

  perform set_config('app.audit_note', coalesce(p_note, ''), true);

  select e.id into v_id from public.entitlements e
  where e.order_id is null and e.revoked_at is null and e.course_key = p_course_key
    and ((v_user is not null and e.user_id = v_user)
         or (v_user is null and e.user_id is null and e.email = v_email));
  if found then
    return v_id;
  end if;

  insert into public.entitlements (user_id, email, course_key, source, granted_by)
  values (v_user, case when v_user is null then v_email end, p_course_key, p_source, auth.uid())
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.admin_revoke_access(p_entitlement_id uuid, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  if p_note is not null and char_length(p_note) > 500 then
    raise exception 'Note too long' using errcode = '22023';
  end if;
  perform set_config('app.audit_note', coalesce(p_note, ''), true);
  update public.entitlements
     set revoked_at = now(), revoke_reason = 'admin'
   where id = p_entitlement_id and revoked_at is null;
  if not found and not exists (select 1 from public.entitlements where id = p_entitlement_id) then
    raise exception 'Unknown entitlement' using errcode = 'P0002';
  end if;
end;
$$;

-- Restores any revoked entitlement (e.g. after a dispute Anita won).
create or replace function public.admin_restore_access(p_entitlement_id uuid, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  if p_note is not null and char_length(p_note) > 500 then
    raise exception 'Note too long' using errcode = '22023';
  end if;
  perform set_config('app.audit_note', coalesce(p_note, ''), true);
  update public.entitlements
     set revoked_at = null, revoke_reason = null
   where id = p_entitlement_id and revoked_at is not null;
  if not found and not exists (select 1 from public.entitlements where id = p_entitlement_id) then
    raise exception 'Unknown entitlement' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.admin_list_members(
  p_search text default null,
  p_limit  integer default 50,
  p_offset integer default 0
)
returns table (
  user_id            uuid,
  email              text,
  display_name       text,
  created_at         timestamptz,
  last_sign_in_at    timestamptz,
  email_confirmed    boolean,
  active_course_keys text[],
  is_admin           boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_pattern text;
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  if p_limit is null or p_limit not between 1 and 200 or p_offset is null or p_offset < 0 then
    raise exception 'Invalid paging' using errcode = '22023';
  end if;
  if p_search is not null and btrim(p_search) <> '' then
    v_pattern := '%' || replace(replace(replace(lower(btrim(p_search)),
                   '\', '\\'), '%', '\%'), '_', '\_') || '%';
  end if;

  return query
    select u.id,
           u.email::text,
           p.display_name,
           u.created_at,
           u.last_sign_in_at,
           u.email_confirmed_at is not null,
           coalesce((select array_agg(e.course_key order by e.course_key)
                     from public.entitlements e
                     where e.user_id = u.id and e.revoked_at is null
                       and (e.expires_at is null or e.expires_at > now())), '{}'),
           exists (select 1 from public.admins a where a.user_id = u.id)
    from auth.users u
    left join public.profiles p on p.id = u.id
    where coalesce(u.is_anonymous, false) = false
      and (v_pattern is null or lower(u.email) like v_pattern)
    order by u.created_at desc
    limit p_limit offset p_offset;
end;
$$;

-- =============================================================================
-- Grants
-- =============================================================================
revoke execute on function
  public.stripe_event_begin(text, text, text, boolean),
  public.stripe_event_finish(text, text, text),
  public.fulfill_checkout(text, text, text, text, bigint, text, text[], text, text, text, text, smallint, timestamptz),
  public.record_refund(text, text, text, text, bigint, bigint),
  public.record_dispute(text, text, text, text, bigint, text),
  public.sync_subscription(text, text, timestamptz, boolean, integer, integer),
  public.issue_claim_token(uuid, interval)
  from public, anon, authenticated;
grant execute on function
  public.stripe_event_begin(text, text, text, boolean),
  public.stripe_event_finish(text, text, text),
  public.fulfill_checkout(text, text, text, text, bigint, text, text[], text, text, text, text, smallint, timestamptz),
  public.record_refund(text, text, text, text, bigint, bigint),
  public.record_dispute(text, text, text, text, bigint, text),
  public.sync_subscription(text, text, timestamptz, boolean, integer, integer),
  public.issue_claim_token(uuid, interval)
  to service_role;

revoke execute on function
  public.claim_pending_entitlements(),
  public.claim_preview(text),
  public.claim_with_token(text),
  public.admin_grant_access(text, uuid, text, text, text),
  public.admin_revoke_access(uuid, text),
  public.admin_restore_access(uuid, text),
  public.admin_list_members(text, integer, integer)
  from public, anon;
grant execute on function
  public.claim_pending_entitlements(),
  public.claim_preview(text),
  public.claim_with_token(text),
  public.admin_grant_access(text, uuid, text, text, text),
  public.admin_revoke_access(uuid, text),
  public.admin_restore_access(uuid, text),
  public.admin_list_members(text, integer, integer)
  to authenticated;
