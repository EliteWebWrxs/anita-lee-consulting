# Pending migrations (NOT applied)

Files here are proposals that need the developer's and owner's approval.
`supabase db reset` / `supabase db push` ignore this folder.

| File | What | Why pending |
|---|---|---|
| `20261206000500_private_course_downloads.sql` | Private Storage bucket `course-downloads` for paid worksheets, served by short-lived signed URLs after `has_course_access` | Widens Supabase scope beyond accounts/access/progress (integrations.md section 10, item 4). Anita would upload files in /admin or the Supabase dashboard instead of Sanity. |

To adopt: `git mv supabase/pending/20261206000500_private_course_downloads.sql supabase/migrations/`
and `git mv supabase/pending/tests/05_private_downloads.test.sql supabase/tests/`, then `supabase db reset` locally.
To drop: delete both files. Nothing else depends on them.
