-- Course access and visibility as: signed out, member without course,
-- member with course, refunded member, expired subscriber, admin.
-- Plus self-grant attempts.
begin;
create extension if not exists pgtap with schema extensions;
select plan(32);

-- ---------------------------------------------------------------- helpers
create schema alc_test;
create function alc_test.as_user(p_uid uuid) returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', p_uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
$$;
create function alc_test.as_anon() returns void language sql as $$
  select set_config('request.jwt.claims', '{"role":"anon"}', true);
$$;
grant usage on schema alc_test to anon, authenticated, service_role;
grant execute on all functions in schema alc_test to anon, authenticated, service_role;

-- ---------------------------------------------------------------- fixtures
insert into auth.users (id, email, email_confirmed_at) values
  ('a0000000-0000-4000-8000-000000000001', 'admin@example.com',     now()),
  ('10000000-0000-4000-8000-000000000001', 'with.course@example.com', now()),
  ('20000000-0000-4000-8000-000000000002', 'no.course@example.com',   now()),
  ('30000000-0000-4000-8000-000000000003', 'refunded@example.com',    now()),
  ('40000000-0000-4000-8000-000000000004', 'expired@example.com',     now());
insert into public.admins (user_id) values ('a0000000-0000-4000-8000-000000000001');

-- member 1 buys course A (signed in)
select public.fulfill_checkout('cs_test_m1', 'with.course@example.com', 'payment', 'paid', 19700, 'usd',
  array['course-a'], 'pi_m1', null, 'cus_m1', '10000000-0000-4000-8000-000000000001');
-- member 3 buys course A, then gets a full refund
select public.fulfill_checkout('cs_test_m3', 'refunded@example.com', 'payment', 'paid', 19700, 'usd',
  array['course-a'], 'pi_m3', null, null, '30000000-0000-4000-8000-000000000003');
select public.record_refund('cs_test_m3', 'pi_m3', 'refunded@example.com', 'usd', 19700, 19700);
-- member 4 had a subscription whose access window has passed
select public.fulfill_checkout('cs_test_m4', 'expired@example.com', 'subscription', 'paid', 2900, 'usd',
  array['course-a'], null, 'sub_m4', null, '40000000-0000-4000-8000-000000000004',
  null, now() - interval '1 day');

-- ---------------------------------------------------------------- signed out
select alc_test.as_anon();
set local role anon;

select throws_ok($$ select public.has_course_access('course-a') $$, '42501', null,
  'signed out: cannot call has_course_access');
select throws_ok($$ select * from public.entitlements $$, '42501', null,
  'signed out: cannot read entitlements');
select throws_ok($$ select * from public.orders $$, '42501', null,
  'signed out: cannot read orders');
select throws_ok($$ select * from public.lesson_progress $$, '42501', null,
  'signed out: cannot read progress');
select throws_ok($$ insert into public.entitlements (email, course_key, source) values ('x@example.com', 'course-a', 'comp') $$,
  '42501', null, 'signed out: cannot insert entitlements');

-- ---------------------------------------------------------------- member without course
reset role;
select alc_test.as_user('20000000-0000-4000-8000-000000000002');
set local role authenticated;

select is(public.has_course_access('course-a'), false, 'member without course: no access');
select is_empty($$ select * from public.entitlements $$, 'member without course: sees no entitlements');
select is_empty($$ select * from public.orders $$, 'member without course: sees no one else''s orders');
select is_empty($$ select * from public.profiles where id <> '20000000-0000-4000-8000-000000000002' $$,
  'member without course: sees no other profiles');
select is(public.is_admin(), false, 'member is not admin');

-- self-grant attempts
select throws_ok($$ insert into public.entitlements (user_id, course_key, source)
                    values ('20000000-0000-4000-8000-000000000002', 'course-a', 'comp') $$,
  '42501', null, 'self-grant: direct insert into entitlements is denied');
select throws_ok($$ update public.entitlements set user_id = '20000000-0000-4000-8000-000000000002' $$,
  '42501', null, 'self-grant: updating entitlements is denied');
select throws_ok($$ select public.fulfill_checkout('cs_test_fake', 'no.course@example.com', 'payment', 'paid', 0, 'usd', array['course-a']) $$,
  '42501', null, 'self-grant: calling the webhook grant function is denied');
select throws_ok($$ select public.admin_grant_access('course-a', '20000000-0000-4000-8000-000000000002') $$,
  '42501', 'Admins only', 'self-grant: admin_grant_access is denied to members');
select throws_ok($$ insert into public.admins (user_id) values ('20000000-0000-4000-8000-000000000002') $$,
  '42501', null, 'self-promote: inserting into admins is denied');
select throws_ok($$ insert into public.orders (checkout_session_id, email, mode, status, amount_total, currency)
                    values ('cs_test_forged', 'no.course@example.com', 'payment', 'paid', 0, 'usd') $$,
  '42501', null, 'forging an order is denied');
select throws_ok($$ update public.profiles set id = '10000000-0000-4000-8000-000000000001' $$,
  '42501', null, 'profiles: only display_name is updatable');
select lives_ok($$ update public.profiles set display_name = 'No Course' $$,
  'profiles: member can update own display name');

-- ---------------------------------------------------------------- member with course
reset role;
select alc_test.as_user('10000000-0000-4000-8000-000000000001');
set local role authenticated;

select is(public.has_course_access('course-a'), true, 'member with course: has access to course A');
select is(public.has_course_access('course-b'), false, 'member with course: no access to course B');
select results_eq($$ select course_key from public.my_courses $$, $$ values ('course-a') $$,
  'member with course: my_courses lists course A');
select results_eq($$ select count(*)::int from public.orders $$, $$ values (1) $$,
  'member with course: sees exactly own order');
select results_eq($$ select stripe_customer_id from public.customers $$, $$ values ('cus_m1') $$,
  'member with course: sees own Stripe customer link');
select results_eq(
  $$ with u as (update public.profiles set display_name = 'Hacked'
                where id = '20000000-0000-4000-8000-000000000002' returning 1)
     select count(*)::int from u $$,
  $$ values (0) $$, 'member cannot update another member''s profile');
select throws_ok($$ select count(*) from public.claim_tokens $$, '42501', null,
  'member cannot read claim tokens');
select is_empty($$ select * from public.stripe_events $$, 'member sees no webhook events');

-- ---------------------------------------------------------------- refunded member
reset role;
select alc_test.as_user('30000000-0000-4000-8000-000000000003');
set local role authenticated;

select is(public.has_course_access('course-a'), false, 'refunded member: access revoked');
select results_eq($$ select status from public.orders $$, $$ values ('refunded') $$,
  'refunded member: sees own order as refunded');
select is_empty($$ select * from public.my_courses $$, 'refunded member: my_courses is empty');

-- ---------------------------------------------------------------- expired subscriber
reset role;
select alc_test.as_user('40000000-0000-4000-8000-000000000004');
set local role authenticated;
select is(public.has_course_access('course-a'), false, 'expired subscription: no access after expires_at');

-- ---------------------------------------------------------------- admin
reset role;
select alc_test.as_user('a0000000-0000-4000-8000-000000000001');
set local role authenticated;

select is(public.has_course_access('course-b'), true, 'admin can open any course (preview)');
select results_eq($$ select count(*)::int from public.orders $$, $$ values (3) $$,
  'admin sees all orders');

reset role;
select * from finish();
rollback;
