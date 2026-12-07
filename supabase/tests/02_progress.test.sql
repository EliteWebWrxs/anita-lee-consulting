-- Lesson progress: owner-only, and only for courses the owner can access.
begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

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

insert into auth.users (id, email, email_confirmed_at) values
  ('10000000-0000-4000-8000-000000000001', 'with.course@example.com', now()),
  ('20000000-0000-4000-8000-000000000002', 'no.course@example.com',   now()),
  ('30000000-0000-4000-8000-000000000003', 'refunded@example.com',    now()),
  ('50000000-0000-4000-8000-000000000005', 'other.buyer@example.com', now());

select public.fulfill_checkout('cs_test_p1', 'with.course@example.com', 'payment', 'paid', 100, 'usd',
  array['course-a'], 'pi_p1', null, null, '10000000-0000-4000-8000-000000000001');
select public.fulfill_checkout('cs_test_p5', 'other.buyer@example.com', 'payment', 'paid', 100, 'usd',
  array['course-a'], 'pi_p5', null, null, '50000000-0000-4000-8000-000000000005');
select public.fulfill_checkout('cs_test_p3', 'refunded@example.com', 'payment', 'paid', 100, 'usd',
  array['course-a'], 'pi_p3', null, null, '30000000-0000-4000-8000-000000000003');

-- member 5 already has progress
insert into public.lesson_progress (user_id, course_key, lesson_key, last_position_seconds)
values ('50000000-0000-4000-8000-000000000005', 'course-a', 'lesson-1', 120);
-- member 3 made progress before the refund
insert into public.lesson_progress (user_id, course_key, lesson_key, last_position_seconds)
values ('30000000-0000-4000-8000-000000000003', 'course-a', 'lesson-1', 30);
select public.record_refund('cs_test_p3', 'pi_p3', 'refunded@example.com', 'usd', 100, 100);

-- ---------------------------------------------------------------- signed out
select alc_test.as_anon();
set local role anon;
select throws_ok($$ select public.save_lesson_progress('course-a', 'lesson-1', 10) $$, '42501', null,
  'signed out: cannot save progress');

-- ---------------------------------------------------------------- member with course
reset role;
select alc_test.as_user('10000000-0000-4000-8000-000000000001');
set local role authenticated;

select results_eq(
  $$ select lesson_just_completed, completed_lessons, course_just_completed
     from public.save_lesson_progress('course-a', 'lesson-1', 42) $$,
  $$ values (false, 0, false) $$, 'owner: saves position');
select results_eq(
  $$ select last_position_seconds from public.lesson_progress where lesson_key = 'lesson-1' $$,
  $$ values (42) $$, 'owner: position stored, and only own row is visible');
select results_eq(
  $$ select lesson_just_completed, completed_lessons, course_just_completed
     from public.save_lesson_progress('course-a', 'lesson-1', 300, true, 2) $$,
  $$ values (true, 1, false) $$, 'owner: lesson completion reported once');
select results_eq(
  $$ select lesson_just_completed from public.save_lesson_progress('course-a', 'lesson-1', 5, false, 2) $$,
  $$ values (false) $$, 'owner: re-saving does not undo or re-report completion');
select results_eq(
  $$ select course_just_completed, completed_lessons
     from public.save_lesson_progress('course-a', 'lesson-2', null, true, 2) $$,
  $$ values (true, 2) $$, 'owner: course completion reported when all lessons are complete');
select results_eq(
  $$ select last_lesson_key, completed_at is not null from public.course_progress $$,
  $$ values ('lesson-2'::text, true) $$, 'owner: resume pointer and course completion stored');
select results_eq(
  $$ select last_position_seconds from public.lesson_progress where lesson_key = 'lesson-1' $$,
  $$ values (5) $$, 'owner: latest position kept after completion (resume)');

select throws_ok($$ select public.save_lesson_progress('course-b', 'lesson-1', 10) $$, '42501', null,
  'owner: cannot save progress for a course without access');
select throws_ok($$ insert into public.lesson_progress (course_key, lesson_key) values ('course-b', 'lesson-9') $$,
  '42501', null, 'owner: direct insert for a course without access is denied by RLS');
select throws_ok($$ select public.save_lesson_progress('course-a', 'lesson-1', -5) $$, '22023', null,
  'input validation: negative position rejected');
select throws_ok($$ select public.save_lesson_progress('course-a', 'drafts.lesson-1', 5) $$, '23514', null,
  'input validation: Sanity draft ids are rejected as lesson keys');

-- other users' progress
select throws_ok(
  $$ insert into public.lesson_progress (user_id, course_key, lesson_key)
     values ('50000000-0000-4000-8000-000000000005', 'course-a', 'lesson-2') $$,
  '42501', null, 'cannot insert progress for another user');
select results_eq(
  $$ with u as (update public.lesson_progress set last_position_seconds = 0
                where user_id = '50000000-0000-4000-8000-000000000005' returning 1)
     select count(*)::int from u $$,
  $$ values (0) $$, 'cannot update another user''s progress (0 rows)');
select throws_ok(
  $$ update public.lesson_progress set user_id = '50000000-0000-4000-8000-000000000005'
     where user_id = '10000000-0000-4000-8000-000000000001' $$,
  '42501', null, 'cannot move own progress rows to another user');
select throws_ok($$ delete from public.lesson_progress $$, '42501', null,
  'members cannot delete progress');

-- ---------------------------------------------------------------- member without course
reset role;
select alc_test.as_user('20000000-0000-4000-8000-000000000002');
set local role authenticated;
select throws_ok($$ select public.save_lesson_progress('course-a', 'lesson-1', 10) $$, '42501', null,
  'member without course: cannot save progress');

-- ---------------------------------------------------------------- refunded member
reset role;
select alc_test.as_user('30000000-0000-4000-8000-000000000003');
set local role authenticated;
select throws_ok($$ select public.save_lesson_progress('course-a', 'lesson-1', 60) $$, '42501', null,
  'refunded member: cannot write progress any more');
select results_eq(
  $$ select last_position_seconds from public.lesson_progress $$,
  $$ values (30) $$, 'refunded member: can still read own past progress');

reset role;
select * from finish();
rollback;
