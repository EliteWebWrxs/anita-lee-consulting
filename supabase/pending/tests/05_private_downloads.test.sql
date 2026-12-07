-- PENDING: tests for supabase/pending/20261206000500_private_course_downloads.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

create schema alc_test;
create function alc_test.as_user(p_uid uuid) returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', p_uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
$$;
grant usage on schema alc_test to anon, authenticated;
grant execute on all functions in schema alc_test to anon, authenticated;

insert into auth.users (id, email, email_confirmed_at) values
  ('a0000000-0000-4000-8000-000000000001', 'admin@example.com', now()),
  ('10000000-0000-4000-8000-000000000001', 'with.course@example.com', now()),
  ('20000000-0000-4000-8000-000000000002', 'no.course@example.com', now());
insert into public.admins (user_id) values ('a0000000-0000-4000-8000-000000000001');
select public.fulfill_checkout('cs_test_s1', 'with.course@example.com', 'payment', 'paid', 100, 'usd',
  array['course-a'], 'pi_s1', null, null, '10000000-0000-4000-8000-000000000001');
insert into storage.objects (bucket_id, name) values
  ('course-downloads', 'course-a/lesson-1/worksheet.pdf'),
  ('course-downloads', 'course-b/lesson-1/other.pdf');

select is((select public from storage.buckets where id = 'course-downloads'), false, 'bucket is private');

set local role anon;
select is_empty($$ select * from storage.objects where bucket_id = 'course-downloads' $$,
  'signed out: no downloads visible');

reset role;
select alc_test.as_user('20000000-0000-4000-8000-000000000002');
set local role authenticated;
select is_empty($$ select * from storage.objects where bucket_id = 'course-downloads' $$,
  'member without course: no downloads visible');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('course-downloads', 'course-a/x/evil.pdf') $$,
  '42501', null, 'member cannot upload');

reset role;
select alc_test.as_user('10000000-0000-4000-8000-000000000001');
set local role authenticated;
select results_eq($$ select name from storage.objects where bucket_id = 'course-downloads' $$,
  $$ values ('course-a/lesson-1/worksheet.pdf') $$, 'member with course: only that course''s files');
select results_eq(
  $$ with d as (delete from storage.objects where bucket_id = 'course-downloads' returning 1) select count(*)::int from d $$,
  $$ values (0) $$, 'member cannot delete files');

reset role;
select alc_test.as_user('a0000000-0000-4000-8000-000000000001');
set local role authenticated;
select lives_ok($$ insert into storage.objects (bucket_id, name) values ('course-downloads', 'course-b/lesson-2/new.pdf') $$,
  'admin can upload');
select results_eq($$ select count(*)::int from storage.objects where bucket_id = 'course-downloads' $$,
  $$ values (3) $$, 'admin sees all files');

reset role;
select * from finish();
rollback;
