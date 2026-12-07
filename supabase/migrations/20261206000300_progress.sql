-- =============================================================================
-- Members area, part 3: lesson progress and resume pointer
--   lesson_progress  per member, course, lesson: started, completed, position
--   course_progress  per member, course: last lesson opened (resume), completed
--   save_lesson_progress(...)  one call from the progress server action
--
-- Writes are allowed only for the owner AND only for a course the owner can
-- currently access (has_course_access), enforced by RLS. The RPC is
-- security INVOKER, so the same policies apply to it.
-- The database cannot know whether a lesson belongs to a course (that lives in
-- Sanity): the server action must check lesson_key is in course_key's
-- curriculum before calling. A member who skips that only affects their own rows.
-- Data loss: none (new objects only).
-- =============================================================================

create table public.lesson_progress (
  user_id               uuid not null default auth.uid()
                        references auth.users (id) on delete cascade,
  course_key            text not null check (
                          course_key ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$'
                          and course_key !~ '^(drafts|versions)\.'),
  lesson_key            text not null check (
                          lesson_key ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$'
                          and lesson_key !~ '^(drafts|versions)\.'),
  started_at            timestamptz not null default now(),
  completed_at          timestamptz,
  last_position_seconds integer not null default 0
                        check (last_position_seconds between 0 and 86400),
  updated_at            timestamptz not null default now(),
  primary key (user_id, course_key, lesson_key)
);
comment on table public.lesson_progress is
  'Per-lesson progress. course_key / lesson_key are Sanity published _ids.';

create trigger lesson_progress_set_updated_at
  before update on public.lesson_progress
  for each row execute function private.set_updated_at();

create table public.course_progress (
  user_id         uuid not null default auth.uid()
                  references auth.users (id) on delete cascade,
  course_key      text not null check (
                    course_key ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$'
                    and course_key !~ '^(drafts|versions)\.'),
  last_lesson_key text not null check (
                    last_lesson_key ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$'
                    and last_lesson_key !~ '^(drafts|versions)\.'),
  last_opened_at  timestamptz not null default now(),
  completed_at    timestamptz,
  updated_at      timestamptz not null default now(),
  primary key (user_id, course_key)
);
comment on table public.course_progress is
  'Resume pointer and course completion per member.';

create trigger course_progress_set_updated_at
  before update on public.course_progress
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- RLS, grants, policies
-- -----------------------------------------------------------------------------
alter table public.lesson_progress enable row level security;
alter table public.course_progress enable row level security;

revoke all on table public.lesson_progress, public.course_progress
  from anon, authenticated, service_role;

grant select, insert, update on table public.lesson_progress, public.course_progress to authenticated;
grant select, insert, update, delete on table public.lesson_progress, public.course_progress to service_role;
-- No delete for members (no "reset progress" feature in v1). Rows go when the
-- account is deleted (on delete cascade).

create policy "lesson_progress: owner or admin can read"
  on public.lesson_progress for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "lesson_progress: owner can insert for an accessible course"
  on public.lesson_progress for insert to authenticated
  with check (user_id = (select auth.uid()) and public.has_course_access(course_key));

create policy "lesson_progress: owner can update for an accessible course"
  on public.lesson_progress for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.has_course_access(course_key));

create policy "course_progress: owner or admin can read"
  on public.course_progress for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "course_progress: owner can insert for an accessible course"
  on public.course_progress for insert to authenticated
  with check (user_id = (select auth.uid()) and public.has_course_access(course_key));

create policy "course_progress: owner can update for an accessible course"
  on public.course_progress for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.has_course_access(course_key));

-- -----------------------------------------------------------------------------
-- save_lesson_progress: called by the progress server action (throttled player
-- timeupdate, pause, ended, or "mark complete").
--   p_position_seconds  null = leave unchanged
--   p_completed         true = mark complete (completion is never undone here)
--   p_total_lessons     lesson count from Sanity; when given, the course is
--                       marked complete once that many lessons are complete
-- Returns flags the server uses to fire lesson_complete / course_complete once.
-- -----------------------------------------------------------------------------
create or replace function public.save_lesson_progress(
  p_course_key       text,
  p_lesson_key       text,
  p_position_seconds integer default null,
  p_completed        boolean default false,
  p_total_lessons    integer default null
)
returns table (
  lesson_completed_at   timestamptz,
  lesson_just_completed boolean,
  completed_lessons     integer,
  course_completed_at   timestamptz,
  course_just_completed boolean
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid               uuid := auth.uid();
  v_prev_lesson_done  timestamptz;
  v_prev_course_done  timestamptz;
  v_lesson_done       timestamptz;
  v_course_done       timestamptz;
  v_count             integer;
begin
  if v_uid is null then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  if p_position_seconds is not null and (p_position_seconds < 0 or p_position_seconds > 86400) then
    raise exception 'Invalid position' using errcode = '22023';
  end if;
  if p_total_lessons is not null and (p_total_lessons < 1 or p_total_lessons > 1000) then
    raise exception 'Invalid lesson count' using errcode = '22023';
  end if;
  if not public.has_course_access(p_course_key) then
    raise exception 'No access to this course' using errcode = '42501';
  end if;

  select lp.completed_at into v_prev_lesson_done
  from public.lesson_progress lp
  where lp.user_id = v_uid and lp.course_key = p_course_key and lp.lesson_key = p_lesson_key;

  insert into public.lesson_progress as lp
    (user_id, course_key, lesson_key, last_position_seconds, completed_at)
  values
    (v_uid, p_course_key, p_lesson_key, coalesce(p_position_seconds, 0),
     case when p_completed then now() end)
  on conflict (user_id, course_key, lesson_key) do update
    set last_position_seconds = coalesce(p_position_seconds, lp.last_position_seconds),
        completed_at          = coalesce(lp.completed_at, excluded.completed_at)
  returning lp.completed_at into v_lesson_done;

  select cp.completed_at into v_prev_course_done
  from public.course_progress cp
  where cp.user_id = v_uid and cp.course_key = p_course_key;

  insert into public.course_progress as cp (user_id, course_key, last_lesson_key, last_opened_at)
  values (v_uid, p_course_key, p_lesson_key, now())
  on conflict (user_id, course_key) do update
    set last_lesson_key = excluded.last_lesson_key,
        last_opened_at  = excluded.last_opened_at;

  select count(*)::integer into v_count
  from public.lesson_progress lp
  where lp.user_id = v_uid and lp.course_key = p_course_key and lp.completed_at is not null;

  if p_total_lessons is not null and v_count >= p_total_lessons then
    update public.course_progress cp
      set completed_at = coalesce(cp.completed_at, now())
      where cp.user_id = v_uid and cp.course_key = p_course_key
      returning cp.completed_at into v_course_done;
  else
    v_course_done := v_prev_course_done;
  end if;

  return query select
    v_lesson_done,
    (v_prev_lesson_done is null and v_lesson_done is not null),
    v_count,
    v_course_done,
    (v_prev_course_done is null and v_course_done is not null);
end;
$$;
comment on function public.save_lesson_progress(text, text, integer, boolean, integer) is
  'Upsert the caller''s lesson progress and resume pointer. Requires course access (RLS).';

revoke execute on function public.save_lesson_progress(text, text, integer, boolean, integer)
  from public, anon;
grant execute on function public.save_lesson_progress(text, text, integer, boolean, integer)
  to authenticated;
