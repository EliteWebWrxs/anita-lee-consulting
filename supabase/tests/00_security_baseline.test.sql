-- Security baseline: every public table has RLS, anon has no table access,
-- every security definer function pins search_path, and service-only
-- functions are not executable by API roles.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0, 'RLS is enabled on every table in public');

select is(
  (select count(*)::int from information_schema.role_table_grants
   where table_schema = 'public' and grantee = 'anon'),
  0, 'anon has no privileges on any public table or view');

select is(
  (select count(*)::int from information_schema.role_table_grants
   where table_schema = 'public' and grantee = 'authenticated'
     and privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')
     and table_name not in ('lesson_progress', 'course_progress')),
  0, 'authenticated cannot insert/delete anywhere except progress (profiles has a column-level update only)');

select is(
  (select count(*)::int from information_schema.role_table_grants
   where table_schema = 'public' and grantee = 'authenticated'
     and table_name in ('claim_tokens', 'analytics_sent')),
  0, 'claim_tokens and analytics_sent are invisible to members');

select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname in ('public', 'private') and p.prosecdef
     and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) cfg
                     where cfg like 'search_path=%')),
  0, 'every security definer function has a fixed search_path');

select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')),
  0, 'anon cannot execute any public function');

select ok(
  not has_function_privilege('authenticated', 'public.fulfill_checkout(text, text, text, text, bigint, text, text[], text, text, text, text, smallint, timestamptz)', 'execute')
  and not has_function_privilege('authenticated', 'public.record_refund(text, text, text, text, bigint, bigint)', 'execute')
  and not has_function_privilege('authenticated', 'public.record_dispute(text, text, text, text, bigint, text)', 'execute')
  and not has_function_privilege('authenticated', 'public.sync_subscription(text, text, timestamptz, boolean, integer, integer)', 'execute')
  and not has_function_privilege('authenticated', 'public.issue_claim_token(uuid, interval)', 'execute')
  and not has_function_privilege('authenticated', 'public.stripe_event_begin(text, text, text, boolean)', 'execute'),
  'webhook functions are not executable by members');

select ok(
  has_function_privilege('service_role', 'public.fulfill_checkout(text, text, text, text, bigint, text, text[], text, text, text, text, smallint, timestamptz)', 'execute')
  and has_table_privilege('service_role', 'public.entitlements', 'insert')
  and not has_table_privilege('service_role', 'public.access_audit_log', 'update')
  and not has_table_privilege('service_role', 'public.access_audit_log', 'delete'),
  'service_role can run the webhook; the audit log is append-only even for it');

select is(
  (select count(*)::int from information_schema.schemata s
   where s.schema_name = 'private'
     and (has_schema_privilege('anon', 'private', 'usage')
          or has_schema_privilege('authenticated', 'private', 'usage'))),
  0, 'private schema is not usable by API roles');

select * from finish();
rollback;
