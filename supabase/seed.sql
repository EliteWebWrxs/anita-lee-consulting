-- =============================================================================
-- LOCAL TEST DATA ONLY. Loaded by `supabase db reset` on the LOCAL stack.
-- Never run against a hosted project. No real people, no real Stripe ids.
--
-- Sign in locally (password below is a throwaway for the local stack only,
-- or use a magic link: emails land in the local Mailpit at :54324):
--   admin@example.com        admin (Anita's role), sees /admin
--   member@example.com       owns TEST course A
--   no-course@example.com    signed up, owns nothing
--   refunded@example.com     bought TEST course A, fully refunded
-- Pending purchase (no account yet): pending.buyer@example.com
--   -> sign up locally with that email and confirm it to see the auto-claim.
--
-- Course keys must match the _id of TEST course documents in your local /
-- development Sanity "courses" dataset. Change them here if yours differ.
-- =============================================================================

-- ---------------------------------------------------------------- users
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
  extensions.crypt('local-test-only-123', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from (values
  ('a0000000-0000-4000-8000-0000000000a1'::uuid, 'admin@example.com'),
  ('a0000000-0000-4000-8000-0000000000b2'::uuid, 'member@example.com'),
  ('a0000000-0000-4000-8000-0000000000c3'::uuid, 'no-course@example.com'),
  ('a0000000-0000-4000-8000-0000000000d4'::uuid, 'refunded@example.com')
) as u (id, email);

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text, 'email',
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
       now(), now(), now()
from auth.users u
where u.email in ('admin@example.com', 'member@example.com', 'no-course@example.com', 'refunded@example.com');

update public.profiles set display_name = 'Test Admin'  where id = 'a0000000-0000-4000-8000-0000000000a1';
update public.profiles set display_name = 'Test Member' where id = 'a0000000-0000-4000-8000-0000000000b2';

insert into public.admins (user_id, note)
values ('a0000000-0000-4000-8000-0000000000a1', 'Local test admin');

-- ---------------------------------------------------------------- purchases (through the same functions the webhook uses)
select public.fulfill_checkout(
  'cs_test_seed_member', 'member@example.com', 'payment', 'paid', 19700, 'usd',
  array['course-test-a'], 'pi_TestSeedMember', null, 'cus_testseedmember',
  'a0000000-0000-4000-8000-0000000000b2');

select public.fulfill_checkout(
  'cs_test_seed_refunded', 'refunded@example.com', 'payment', 'paid', 19700, 'usd',
  array['course-test-a'], 'pi_TestSeedRefunded', null, null,
  'a0000000-0000-4000-8000-0000000000d4');
select public.record_refund(
  'cs_test_seed_refunded', 'pi_TestSeedRefunded', 'refunded@example.com', 'usd', 19700, 19700);

select public.fulfill_checkout(
  'cs_test_seed_pending', 'pending.buyer@example.com', 'payment', 'paid', 19700, 'usd',
  array['course-test-a'], 'pi_TestSeedPending');

-- ---------------------------------------------------------------- progress for the member
insert into public.lesson_progress (user_id, course_key, lesson_key, last_position_seconds, completed_at)
values
  ('a0000000-0000-4000-8000-0000000000b2', 'course-test-a', 'lesson-test-1', 610, now() - interval '2 days'),
  ('a0000000-0000-4000-8000-0000000000b2', 'course-test-a', 'lesson-test-2', 95, null);
insert into public.course_progress (user_id, course_key, last_lesson_key)
values ('a0000000-0000-4000-8000-0000000000b2', 'course-test-a', 'lesson-test-2');

-- Seeding queued outbox jobs; clear them so the local worker sends nothing.
delete from public.outbox;
