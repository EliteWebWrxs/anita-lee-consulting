-- =============================================================================
-- PENDING APPROVAL. Not in supabase/migrations/, so it is not applied.
-- Private Storage bucket for paid lesson downloads (PDF worksheets etc.).
--
-- Object path convention:  <course_key>/<lesson_key>/<file name>
--   course_key / lesson_key = Sanity published _ids, e.g.
--   course-practice-launch/lesson-01-entity/startup-worksheet.pdf
--
-- Members never get a permanent URL. The lesson page's server code:
--   1. checks has_course_access(course_key) with the member's session
--   2. calls storage.from('course-downloads').createSignedUrl(path, 60)
--      WITH THE MEMBER'S SESSION (not the service role), so this SELECT
--      policy is checked a second time by Storage itself
--   3. redirects to the signed URL (valid 60 seconds)
-- Admins upload/replace/delete (from /admin or the Supabase dashboard).
-- Data loss: none (new bucket and policies).
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'course-downloads', 'course-downloads', false, 52428800,  -- 50 MiB
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'image/png', 'image/jpeg', 'application/zip'
  ]
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "course-downloads: members with course access can read"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'course-downloads'
    and public.has_course_access((storage.foldername(name))[1])
  );

create policy "course-downloads: admins can upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'course-downloads' and (select public.is_admin()));

create policy "course-downloads: admins can update"
  on storage.objects for update to authenticated
  using (bucket_id = 'course-downloads' and (select public.is_admin()))
  with check (bucket_id = 'course-downloads' and (select public.is_admin()));

create policy "course-downloads: admins can delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'course-downloads' and (select public.is_admin()));
-- No policy for anon: signed-out visitors get nothing.
