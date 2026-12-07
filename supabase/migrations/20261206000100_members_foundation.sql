-- =============================================================================
-- Members area, part 1: foundation
--   * private schema for internal helpers (NOT exposed through the Data API)
--   * profiles (one row per auth user, owner-editable display name only)
--   * admins (who may use /admin; editable only with SQL, never from the app)
--   * is_admin()
--
-- Scope: Supabase holds ONLY member accounts, purchases, course access and
-- progress. Course content lives in Sanity. Courses and lessons are referenced
-- by their stable Sanity document _id ("course key", "lesson key").
--
-- Grants are explicit on every object. Supabase stopped auto-granting new
-- public tables to anon/authenticated/service_role (changelog 45329), and on
-- older projects the default grants are too broad, so we revoke then grant.
-- Data loss: none (creates new objects only).
-- =============================================================================

create schema if not exists private;
revoke all on schema private from public;
-- No role gets usage on private: triggers resolve their functions by oid, so
-- API roles never need to see this schema.

-- -----------------------------------------------------------------------------
-- updated_at helper
-- -----------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function private.set_updated_at() from public;

-- -----------------------------------------------------------------------------
-- profiles: deliberately tiny. Email stays in auth.users (no copy here).
-- -----------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text
               check (display_name is null or char_length(btrim(display_name)) between 1 and 80),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
comment on table public.profiles is
  'One row per member. Created by the auth.users trigger. Owner may edit display_name only.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- admins: role table. Not based on user_metadata (user-editable) and not on
-- app_metadata (needs a token refresh to take effect or be removed).
-- Add an admin with SQL only:  insert into public.admins (user_id) values ('<uuid>');
-- -----------------------------------------------------------------------------
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  note       text check (note is null or char_length(note) <= 200),
  created_at timestamptz not null default now()
);
comment on table public.admins is
  'Users allowed to use /admin. Managed with SQL by the developer, never from the app.';

-- -----------------------------------------------------------------------------
-- is_admin(): security definer so policies can call it without exposing the
-- admins table. Fixed empty search_path; everything schema-qualified.
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;
comment on function public.is_admin() is
  'True when the calling user (JWT sub) is in public.admins.';

-- -----------------------------------------------------------------------------
-- RLS + grants
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.admins   enable row level security;

revoke all on table public.profiles from anon, authenticated, service_role;
revoke all on table public.admins   from anon, authenticated, service_role;

grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;
grant select on table public.admins to authenticated;
grant select, insert, update, delete on table public.profiles to service_role;
grant select, insert, update, delete on table public.admins   to service_role;

create policy "profiles: owner or admin can read"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "profiles: owner can update own display name"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "admins: admins can read the admin list"
  on public.admins for select to authenticated
  using ((select public.is_admin()));
-- No insert/update/delete policies: admins are managed with SQL only.

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;
