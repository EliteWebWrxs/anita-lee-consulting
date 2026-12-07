-- Stripe webhook functions (as service_role) and the claim flows.
begin;
create extension if not exists pgtap with schema extensions;
select plan(49);

create schema alc_test;
create function alc_test.as_user(p_uid uuid, p_anonymous boolean default false) returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', p_uid, 'role', 'authenticated', 'is_anonymous', p_anonymous)::text, true);
$$;
create function alc_test.as_service() returns void language sql as $$
  select set_config('request.jwt.claims', '{"role":"service_role"}', true);
$$;
grant usage on schema alc_test to anon, authenticated, service_role;
grant execute on all functions in schema alc_test to anon, authenticated, service_role;
create table alc_test.vals (k text primary key, v text);
grant all on alc_test.vals to service_role, authenticated;

insert into auth.users (id, email, email_confirmed_at) values
  ('10000000-0000-4000-8000-000000000001', 'account.a@example.com', now()),
  ('60000000-0000-4000-8000-000000000006', 'existing@example.com', now());
insert into auth.users (id, email, email_confirmed_at) values
  ('70000000-0000-4000-8000-000000000007', 'unconfirmed@example.com', null);

-- ================================================================ as the webhook
select alc_test.as_service();
set local role service_role;

-- idempotency
select is(public.stripe_event_begin('evt_1', 'checkout.session.completed', 'cs_test_1'), true,
  'event: first delivery is processed');
select is(public.stripe_event_begin('evt_1', 'checkout.session.completed', 'cs_test_1'), true,
  'event: retry of an unfinished event is processed again');
select lives_ok($$ select public.stripe_event_finish('evt_1', 'processed') $$, 'event: marked processed');
select is(public.stripe_event_begin('evt_1', 'checkout.session.completed', 'cs_test_1'), false,
  'event: duplicate of a processed event is skipped');

-- 1) signed-in buyer who typed a different email in Checkout
select is(
  public.fulfill_checkout('cs_test_1', 'Typo.Other@Example.com', 'payment', 'paid', 19700, 'usd',
    array['course-a'], 'pi_1', null, 'cus_a', '10000000-0000-4000-8000-000000000001') ->> 'user_id',
  '10000000-0000-4000-8000-000000000001',
  'signed-in buyer: granted to client_reference_id user whatever email they typed');
select is(
  public.fulfill_checkout('cs_test_1', 'Typo.Other@Example.com', 'payment', 'paid', 19700, 'usd',
    array['course-a'], 'pi_1', null, 'cus_a', '10000000-0000-4000-8000-000000000001') -> 'new_course_keys',
  '[]'::jsonb, 'duplicate fulfill: nothing new granted');
select results_eq(
  $$ select count(*)::int from public.entitlements where order_id = (select id from public.orders where checkout_session_id = 'cs_test_1') $$,
  $$ values (1) $$, 'duplicate fulfill: still exactly one entitlement');
select results_eq(
  $$ select count(*)::int from public.outbox where ref = (select id::text from public.orders where checkout_session_id = 'cs_test_1') $$,
  $$ values (3) $$, 'side effects queued once (email, mailchimp, ga4)');
select results_eq($$ select email from public.orders where checkout_session_id = 'cs_test_1' $$,
  $$ values ('typo.other@example.com') $$, 'purchase email normalized (lower/trim)');

-- 2) signed-out buyer whose email matches a confirmed account
select is(
  public.fulfill_checkout('cs_test_2', ' EXISTING@example.com ', 'payment', 'paid', 100, 'usd',
    array['course-a'], 'pi_2') ->> 'user_id',
  '60000000-0000-4000-8000-000000000006', 'signed-out buyer: matched to confirmed account by email');

-- 3) signed-out buyer whose email matches only an UNCONFIRMED account
select is(
  (public.fulfill_checkout('cs_test_3', 'unconfirmed@example.com', 'payment', 'paid', 100, 'usd',
    array['course-a'], 'pi_3') ->> 'pending')::boolean,
  true, 'unconfirmed account email: access stays pending (not attached)');

-- 4) buyer with no account
select is(
  (public.fulfill_checkout('cs_test_4', 'new.buyer@example.com', 'payment', 'paid', 100, 'usd',
    array['course-a', 'course-b'], 'pi_4', null, 'cus_new') ->> 'pending')::boolean,
  true, 'no account: pending entitlements created');
select results_eq(
  $$ select count(*)::int from public.entitlements where email = 'new.buyer@example.com' and user_id is null $$,
  $$ values (2) $$, 'no account: one pending entitlement per course');

-- 5) different email, signed out: paid as B, owns account A
select public.fulfill_checkout('cs_test_5', 'b.address@example.com', 'payment', 'paid', 100, 'usd',
  array['course-c'], 'pi_5');
insert into alc_test.vals
select 'tok', public.issue_claim_token((select id from public.orders where checkout_session_id = 'cs_test_5'));
insert into alc_test.vals
select 'expired_tok', public.issue_claim_token((select id from public.orders where checkout_session_id = 'cs_test_5'));
select ok((select v ~ '^[A-Za-z0-9_-]{43}$' from alc_test.vals where k = 'tok'), 'claim token is 43-char base64url');
select results_eq(
  $$ select count(*)::int from public.claim_tokens t join alc_test.vals v on v.k = 'tok'
     where t.token_hash = sha256(convert_to(v.v, 'UTF8')) $$,
  $$ values (1) $$, 'only the SHA-256 of the token is stored');
reset role;
update public.claim_tokens set created_at = now() - interval '20 days', expires_at = now() - interval '1 day'
 where token_hash = (select sha256(convert_to(v, 'UTF8')) from alc_test.vals where k = 'expired_tok');
select alc_test.as_service();
set local role service_role;

-- 6) async payment: unpaid, then succeeded; and a failed one
select is(
  (public.fulfill_checkout('cs_test_6', 'async@example.com', 'payment', 'unpaid', 100, 'usd',
    array['course-a'], 'pi_6') ->> 'granted')::boolean,
  false, 'async: unpaid session grants nothing yet');
select is(
  (public.fulfill_checkout('cs_test_6', 'async@example.com', 'payment', 'paid', 100, 'usd',
    array['course-a'], 'pi_6') ->> 'granted')::boolean,
  true, 'async: async_payment_succeeded grants');
select is(
  public.fulfill_checkout('cs_test_6b', 'async@example.com', 'payment', 'failed', 100, 'usd',
    array['course-a'], 'pi_6b') ->> 'status',
  'failed', 'async: failed payment recorded, no access');
select results_eq(
  $$ select count(*)::int from public.outbox where kind = 'email_payment_failed' $$,
  $$ values (1) $$, 'async: payment-failed email queued');

-- 7) revocation wins: refund arrives before checkout.session.completed
select public.record_refund('cs_test_7', 'pi_7', 'early.refund@example.com', 'usd', 100, 100);
select is(
  (public.fulfill_checkout('cs_test_7', 'early.refund@example.com', 'payment', 'paid', 100, 'usd',
    array['course-a'], 'pi_7') ->> 'granted')::boolean,
  false, 'out of order: refund recorded first blocks the late grant');

-- 8) partial refund keeps access and flags it; then full refund revokes
select public.fulfill_checkout('cs_test_8', 'existing@example.com', 'payment', 'paid', 1000, 'usd',
  array['course-b'], 'pi_8');
select is(public.record_refund('cs_test_8', 'pi_8', 'existing@example.com', 'usd', 1000, 300) ->> 'status',
  'partially_refunded', 'partial refund: order marked partially_refunded');
select results_eq(
  $$ select revoked_at is null from public.entitlements e join public.orders o on o.id = e.order_id
     where o.checkout_session_id = 'cs_test_8' $$,
  $$ values (true) $$, 'partial refund: access kept');
select results_eq($$ select count(*)::int from public.outbox where kind = 'admin_flag' and ref like 'partial_refund:%' $$,
  $$ values (1) $$, 'partial refund: flagged for admin');
select is((public.record_refund('cs_test_8', 'pi_8', 'existing@example.com', 'usd', 1000, 1000) ->> 'revoked')::int,
  1, 'full refund (cumulative): access revoked');

-- 9) dispute: open revokes, won does not auto-restore
select public.fulfill_checkout('cs_test_9', 'existing@example.com', 'payment', 'paid', 1000, 'usd',
  array['course-d'], 'pi_9');
select is((public.record_dispute('cs_test_9', 'pi_9', 'existing@example.com', 'usd', 1000, 'open') ->> 'revoked')::int,
  1, 'dispute opened: access suspended');
select is(public.record_dispute('cs_test_9', 'pi_9', 'existing@example.com', 'usd', 1000, 'won') ->> 'status',
  'paid', 'dispute won: order back to paid');
select results_eq(
  $$ select revoke_reason from public.entitlements e join public.orders o on o.id = e.order_id
     where o.checkout_session_id = 'cs_test_9' $$,
  $$ values ('disputed') $$, 'dispute won: access stays revoked until Anita restores it');

-- 10) subscription mirroring
select public.fulfill_checkout('cs_test_10', 'existing@example.com', 'subscription', 'paid', 2900, 'usd',
  array['course-m'], null, 'sub_10', null, null, null, now() + interval '30 days');
select public.sync_subscription('sub_10', 'active', now() + interval '30 days', false, 1, 7);
select results_eq(
  $$ select expires_at > now() + interval '36 days' from public.entitlements where course_key = 'course-m' $$,
  $$ values (true) $$, 'subscription active: access until period end + grace');
select public.sync_subscription('sub_10', 'active', now() + interval '30 days', true, 1, 7);
select results_eq(
  $$ select expires_at < now() + interval '31 days' from public.entitlements where course_key = 'course-m' $$,
  $$ values (true) $$, 'cancel at period end: access until period end, no grace');
select public.sync_subscription('sub_10', 'canceled', now() + interval '30 days', false, 1, 7);
select results_eq(
  $$ select revoke_reason from public.entitlements where course_key = 'course-m' $$,
  $$ values ('subscription_ended') $$, 'subscription deleted: access revoked');
select public.sync_subscription('sub_10', 'active', now() + interval '60 days', false, 2, 7);
select results_eq(
  $$ select revoked_at is null from public.entitlements where course_key = 'course-m' $$,
  $$ values (true) $$, 'subscription re-activated: lapse restored');
select is(public.sync_subscription('sub_unknown', 'active', now(), false) ->> 'found', 'false',
  'subscription event before checkout: no-op');

-- 11) payment plan: ending after the last installment must not revoke
select public.fulfill_checkout('cs_test_11', 'existing@example.com', 'subscription', 'paid', 10000, 'usd',
  array['course-p'], null, 'sub_11', null, null, 3::smallint, now() + interval '30 days');
select public.sync_subscription('sub_11', 'canceled', now(), false, 3, 7);
select results_eq(
  $$ select revoked_at is null and expires_at is null from public.entitlements where course_key = 'course-p' $$,
  $$ values (true) $$, 'payment plan fully paid: schedule end keeps lifetime access');
select public.fulfill_checkout('cs_test_12', 'existing@example.com', 'subscription', 'paid', 10000, 'usd',
  array['course-q'], null, 'sub_12', null, null, 3::smallint, now() + interval '30 days');
select public.sync_subscription('sub_12', 'canceled', now(), false, 1, 7);
select results_eq(
  $$ select revoke_reason from public.entitlements where course_key = 'course-q' $$,
  $$ values ('subscription_ended') $$, 'payment plan canceled mid-way: access revoked');

-- ================================================================ sign-up auto-claim (trigger)
reset role;
set local role supabase_auth_admin;   -- the role Supabase Auth uses
insert into auth.users (id, email, email_confirmed_at)
values ('80000000-0000-4000-8000-000000000008', 'New.Buyer@example.com', now());
reset role;
select results_eq(
  $$ select count(*)::int from public.entitlements where user_id = '80000000-0000-4000-8000-000000000008' $$,
  $$ values (2) $$, 'sign-up with confirmed matching email: pending access auto-claimed');
select ok(exists (select 1 from public.profiles where id = '80000000-0000-4000-8000-000000000008'),
  'sign-up: profile row created');
select ok(exists (select 1 from public.customers where user_id = '80000000-0000-4000-8000-000000000008'
                  and stripe_customer_id = 'cus_new'),
  'sign-up: Stripe customer linked for the billing portal');

-- unconfirmed account: nothing until the email is confirmed
select results_eq(
  $$ select count(*)::int from public.entitlements where user_id = '70000000-0000-4000-8000-000000000007' $$,
  $$ values (0) $$, 'unconfirmed account: not claimed');
set local role supabase_auth_admin;
update auth.users set email_confirmed_at = now() where id = '70000000-0000-4000-8000-000000000007';
reset role;
select results_eq(
  $$ select count(*)::int from public.entitlements where user_id = '70000000-0000-4000-8000-000000000007' $$,
  $$ values (1) $$, 'email confirmed later: claimed then');

-- ================================================================ claim link as account A
select alc_test.as_user('10000000-0000-4000-8000-000000000001');
set local role authenticated;
select is(public.has_course_access('course-c'), false, 'account A: no access before claiming');
select results_eq(
  $$ select status, course_keys from public.claim_preview((select v from alc_test.vals where k = 'tok')) $$,
  $$ values ('valid'::text, array['course-c']) $$, 'claim preview shows the course, does not consume');
select is(public.claim_with_token((select v from alc_test.vals where k = 'tok')), array['course-c'],
  'claim link attaches the purchase to the signed-in account');
select is(public.has_course_access('course-c'), true, 'account A: access after claiming');
select is(public.claim_with_token((select v from alc_test.vals where k = 'tok')), array['course-c'],
  'claim link re-opened by the same user is idempotent');
select throws_ok($$ select public.claim_with_token((select v from alc_test.vals where k = 'expired_tok')) $$,
  'P0001', 'This claim link is invalid or has expired', 'expired claim link rejected');
select throws_ok($$ select public.claim_with_token('not-a-token') $$,
  'P0001', 'This claim link is invalid or has expired', 'malformed claim link rejected');
select throws_ok($$ select public.issue_claim_token(gen_random_uuid()) $$, '42501', null,
  'members cannot mint claim tokens');

-- a different user cannot reuse the link
reset role;
select alc_test.as_user('60000000-0000-4000-8000-000000000006');
set local role authenticated;
select throws_ok($$ select public.claim_with_token((select v from alc_test.vals where k = 'tok')) $$,
  'P0001', 'This claim link has already been used', 'used claim link cannot be claimed by someone else');

-- anonymous sessions cannot claim
reset role;
select alc_test.as_user('60000000-0000-4000-8000-000000000006', true);
set local role authenticated;
select throws_ok($$ select public.claim_pending_entitlements() $$, '42501', null,
  'anonymous session cannot claim');

reset role;
select * from finish();
rollback;
