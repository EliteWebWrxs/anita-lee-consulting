-- Admin: grant / revoke / restore with audit log, member list, and denial for
-- non-admins.
begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

create schema alc_test;
create function alc_test.as_user(p_uid uuid) returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', p_uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
$$;
grant usage on schema alc_test to anon, authenticated, service_role;
grant execute on all functions in schema alc_test to anon, authenticated, service_role;
create table alc_test.vals (k text primary key, v uuid);
grant all on alc_test.vals to authenticated;

insert into auth.users (id, email, email_confirmed_at) values
  ('a0000000-0000-4000-8000-000000000001', 'admin@example.com', now()),
  ('20000000-0000-4000-8000-000000000002', 'member@example.com', now()),
  ('90000000-0000-4000-8000-000000000009', 'disputer@example.com', now());
insert into public.admins (user_id) values ('a0000000-0000-4000-8000-000000000001');
select public.fulfill_checkout('cs_test_d', 'disputer@example.com', 'payment', 'paid', 100, 'usd',
  array['course-a'], 'pi_d', null, null, '90000000-0000-4000-8000-000000000009');
select public.record_dispute('cs_test_d', 'pi_d', 'disputer@example.com', 'usd', 100, 'won');
select public.record_dispute('cs_test_d', 'pi_d', 'disputer@example.com', 'usd', 100, 'open');

-- ---------------------------------------------------------------- non-admin
select alc_test.as_user('20000000-0000-4000-8000-000000000002');
set local role authenticated;
select throws_ok($$ select * from public.admin_list_members() $$, '42501', 'Admins only',
  'member cannot list members');
select throws_ok($$ select public.admin_revoke_access(gen_random_uuid()) $$, '42501', 'Admins only',
  'member cannot revoke');
select throws_ok($$ select public.admin_restore_access(gen_random_uuid()) $$, '42501', 'Admins only',
  'member cannot restore');
select is_empty($$ select * from public.access_audit_log $$, 'member cannot read the audit log');
select is_empty($$ select * from public.admins $$, 'member cannot read the admin list');

-- ---------------------------------------------------------------- admin
reset role;
select alc_test.as_user('a0000000-0000-4000-8000-000000000001');
set local role authenticated;

insert into alc_test.vals
select 'grant', public.admin_grant_access('course-b', '20000000-0000-4000-8000-000000000002', null, 'comp', 'Speaker gift');
select ok((select v is not null from alc_test.vals where k = 'grant'), 'admin grants a comp to a member');
select is(public.admin_grant_access('course-b', '20000000-0000-4000-8000-000000000002', null, 'comp'),
  (select v from alc_test.vals where k = 'grant'), 'granting twice returns the same live grant');
select results_eq(
  $$ select action, actor_id, reason, note from public.access_audit_log
     where entitlement_id = (select v from alc_test.vals where k = 'grant') $$,
  $$ values ('grant'::text, 'a0000000-0000-4000-8000-000000000001'::uuid, 'comp'::text, 'Speaker gift'::text) $$,
  'audit log records who granted, the source and the note');

select lives_ok($$ select public.admin_revoke_access((select v from alc_test.vals where k = 'grant'), 'Asked to remove') $$,
  'admin revokes');
select results_eq(
  $$ select action, note from public.access_audit_log
     where entitlement_id = (select v from alc_test.vals where k = 'grant') order by id desc limit 1 $$,
  $$ values ('revoke'::text, 'Asked to remove'::text) $$, 'audit log records the revoke');

select throws_ok($$ select public.admin_grant_access('course-b') $$, '22023', null,
  'grant needs a user or an email');
select throws_ok($$ select public.admin_grant_access('course-b', null, 'x@example.com', 'purchase') $$, '22023', null,
  'admins cannot fake a purchase source');

-- grant to an email with no account yet -> pending, claimed on sign-up
insert into alc_test.vals select 'pending', public.admin_grant_access('course-c', null, ' Future@Example.com ');
select results_eq(
  $$ select user_id is null, email from public.entitlements where id = (select v from alc_test.vals where k = 'pending') $$,
  $$ values (true, 'future@example.com'::text) $$, 'grant to unknown email is pending and normalized');

-- restore after a won dispute
select lives_ok(
  $$ select public.admin_restore_access(
       (select e.id from public.entitlements e join public.orders o on o.id = e.order_id
        where o.checkout_session_id = 'cs_test_d'), 'Dispute won') $$,
  'admin restores access after a won dispute');

select results_eq(
  $$ select email, active_course_keys from public.admin_list_members('DISPUTER') $$,
  $$ values ('disputer@example.com'::text, array['course-a']) $$,
  'member list: search is case-insensitive and shows live courses');
select results_eq($$ select count(*)::int from public.admin_list_members(null, 50, 0) $$,
  $$ values (3) $$, 'member list returns everyone');
select results_eq($$ select count(*)::int from public.admin_list_members('%') $$,
  $$ values (0) $$, 'member list: LIKE wildcards in search are escaped');
select throws_ok($$ insert into public.admins (user_id) values ('20000000-0000-4000-8000-000000000002') $$,
  '42501', null, 'even admins cannot add admins from the app');

reset role;
select * from finish();
rollback;
