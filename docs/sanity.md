# Sanity setup

Owner: frontend-builder. Covers datasets, Studio, preview, schemas and how paid course content is protected.

## Summary

| | Website workspace | Courses workspace |
|---|---|---|
| Studio URL | `/studio/website` | `/studio/courses` |
| Dataset | `production` (`NEXT_PUBLIC_SANITY_DATASET`) | `courses` (`NEXT_PUBLIC_SANITY_COURSES_DATASET`) |
| Visibility | **public** | **private** |
| Contents | site settings, pages, posts, authors, categories, testimonials, case studies, FAQs, speaking topics, events, free resources, redirects | course, module, lesson |
| Read path | API CDN, no token; drafts via `sanityFetch` with server token | server only, `SANITY_COURSES_READ_TOKEN` (`sanity/lib/courses-client.ts`, `server-only`) |
| Preview | Presentation tool → `/api/draft-mode/enable` | Presentation tool → `/api/draft-mode/enable-courses` (course sales pages only) |

Both workspaces are in one Sanity project and one embedded Studio (`sanity.config.ts`, mounted by `app/studio/[[...tool]]/page.tsx`). Anita switches between them with the workspace menu at the top left.

## Paid content: the approach and why

### Requirements (from the intake)

Lesson text, video and downloads must be protected on the server. They must not be readable through a public Sanity dataset or a public file link.

### Facts that shape the design (checked against Sanity docs, December 2026)

1. **A public dataset can be queried by anyone** who knows the project id, and project ids ship to the browser. Anything in `production` must be treated as public.
2. **File and image assets are public on the Sanity CDN even in a private dataset.** Dataset privacy hides the asset *documents* (and so their URLs) from unauthenticated queries. It does not protect the file once someone has the URL. Asset URLs are content hashes (`cdn.sanity.io/files/<project>/<dataset>/<sha1>.<ext>`), so they can't be guessed, but a URL that leaks stays valid until the asset is deleted. Media Library private visibility and signed URLs apply only to Media Library assets, not to dataset assets.
3. **Cross-dataset references need an Enterprise plan.** A public `course` cannot reference private `module`s and `lesson`s.
4. **Token scope**: on non-Enterprise plans, custom roles aren't available. The built-in Viewer role reads *every* dataset in the project. So any Viewer token, including the one used for marketing previews, can read the private courses dataset.

### Decision

- **All course documents (course, module, lesson) live in the private `courses` dataset.** Because of fact 3, this is the only way to keep real, ordered references from course → modules → lessons, which Anita can drag to reorder. The course sales fields aren't secret, but they live there too so everything about one course is edited in one place.
- **The public site reads course data only on the server**, through `sanity/lib/courses-client.ts`. That module imports `server-only`, so a client component that imports it fails the build. Later steps add query helpers there with two strict rules:
  - Public queries (catalog, sales page, curriculum outline) project an explicit allow-list: title, slug, sales fields, module titles, lesson titles and summaries. They never use `...` and never project `body`, `video` or `downloads`.
  - Lesson queries (`body`, `video`, `downloads`) run only after the Supabase entitlement check for the signed-in member and that course.
- **Video**: `lesson.video.videoId` stores only the host's id, never a share link (the field rejects URLs). The host will be set to signed or token playback (Mux signed playback policy, Bunny token authentication, or Vimeo private with domain restriction; host is a pending decision). The server mints a short-lived playback token per member request.
- **Downloads**: stored as Sanity file assets in the private dataset (`storeOriginalFilename: false`), so Anita can upload them in the Studio without a developer. Because of fact 2, the CDN URL is **never sent to the browser**. The route handler `/api/members/downloads/[lesson]/[asset]` (`lib/members/downloads.ts`) checks entitlement and then streams the file from the CDN to the member, with `Cache-Control: private, no-store`.
  - Residual risk: anyone with Studio access, or anyone who gets a server log containing an asset URL, could share it. Mitigation: never log asset URLs. If a URL leaks, re-upload the file and delete the old asset.
  - Upgrade path if stronger protection is wanted: move paid downloads to a private Supabase Storage bucket, or to Media Library private assets, served with short-lived signed URLs. Both change only the server route and the `lesson.downloads` field.
- **Tokens never reach the browser.** `defineLive` is configured with `browserToken: false` because of fact 4. A browser token would expose a key that can read paid lessons. Live draft previews still work inside the Presentation tool, which uses the editor's own Studio session. Outside Presentation, draft mode still shows drafts (rendered on the server), just without instant live updates.
- **Draft mode is not an access bypass.** Member and lesson pages must run the entitlement check whether or not draft mode is on. The Courses Presentation tool previews only course sales pages (`/courses/<slug>`), never lessons.

### Alternatives considered

| Option | Why not (for now) |
|---|---|
| Everything in one public dataset | Lesson bodies and video ids would be queryable by anyone. Fails the requirement. |
| One private dataset for everything | Marketing pages would need token reads everywhere and lose CDN caching. The token would then sit in every code path. |
| Public `course` + private `module`/`lesson` | Needs cross-dataset references (Enterprise). Without them, ordering is by string keys that Anita can break. |
| Separate Sanity project for courses | Gives true token isolation (fact 4). The costs are a second project to own and bill, and members and roles managed twice. Worth revisiting if more than Anita and the developer get Studio access. |
| Enterprise custom roles scoped per dataset | Not on the expected plan. |

## Environment variables

See `.env.example`. Sanity-specific:

- `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_COURSES_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION`: public by design.
- `SANITY_API_READ_TOKEN`: Viewer, server only. Used for website drafts and draft-mode validation.
- `SANITY_COURSES_READ_TOKEN`: Viewer, server only. Used for all courses-dataset reads. Kept separate so it can be rotated on its own. On non-Enterprise plans it has the same read reach as the other token, so treat both as paid-content secrets.
- `SANITY_DRAFT_MODE_SECRET`: reserved for the revalidation webhook and manual preview links. The Presentation tool does not use it; `defineEnableDraftMode` validates against secrets the Studio writes to the dataset.

When env vars are missing, `sanity/env.ts` falls back to a `placeholder` project id. The rest of the app checks `sanityEnv.isConfigured`, so `<SanityLive />` isn't rendered and the draft-mode enable routes return `503` instead of crashing. Type check, lint, tests and build all run with no keys.

## One-time setup (needs Anita's Sanity org; open question 8)

```bash
# after setting NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local
npx sanity dataset create production --visibility public
npx sanity dataset create courses --visibility private
npx sanity cors add http://localhost:3000 --credentials
npx sanity cors add https://<production-domain> --credentials
```

Then create two Viewer robot tokens in sanity.io/manage → API → Tokens, and put them in `.env.local` / Vercel as `SANITY_API_READ_TOKEN` and `SANITY_COURSES_READ_TOKEN`. Confirm the `courses` dataset shows **Private** in the dataset list before uploading any lesson.

## Schemas

Located in `sanity/schemaTypes/`. Validate with `npx sanity schema validate --workspace website` (or `courses`).

- **Shared objects** (both workspaces): `accessibleImage` (image with **required alt text**, which rejects empty alt, file names and "image"/"photo"; editors can mark an image `decorative`, which renders `alt=""`, per SEO plan 5.5), `seo`, `link`, `richText`.
- **Page sections** (`sections/index.ts`): opening, text, image with text, offers, steps, testimonials, case studies, FAQs, speaking topics, events, latest articles, email signup, book a call, call to action. These describe content and purpose only, with no colour, layout or theme fields.
- **Website documents**: `siteSettings` (singleton: home page reference, navigation, footer, social links each with an `active` flag, default SEO), `page` (reserved slugs such as `home` are blocked, which fixes the duplicate `/home`), `post`, `author`, `category`, `testimonial` (required written `permissionToPublish`, plus permission date, source type, URL, date and notes), `caseStudy` (same permission gate), `faq`, `speakingTopic`, `event`, `freeResource` (landing page, Mailchimp tag (required), consent text, thank-you content, delivery file/path), `redirect` (from, to, permanent; validated and unique `from`).
- **Courses documents**: `course` (title, slug, status, sales page fields, price display text, Stripe price id, buyer Mailchimp tag, ordered modules), `module` (ordered lessons), `lesson` (summary, body, video host + id, downloads).
- **Review flags**: `needsReview` on pages, posts, case studies, FAQs, free resources, courses and lessons. While it is on, publishing is blocked. This covers the intake rule that legal, licensing and financial content needs Anita's review.
- **Testimonials and case studies** can't be published until `permissionToPublish` is on. Front-end queries must also filter on `permissionToPublish == true`.

Course testimonials: testimonials live in the public dataset and can't reference a course document, so they use `offer: "course"` and a `courseSlug` string.

## Preview and Visual Editing

- `sanity/lib/client.ts`: public client, stega `studioUrl` → `/studio/website`.
- `sanity/lib/live.ts`: `defineLive` (`sanityFetch`, `SanityLive`), server token only.
- `app/(site)/layout.tsx`: renders `<SanityLive />` when configured, and `<VisualEditing />` plus an exit-preview link when draft mode is on. Studio routes are outside `(site)`, so none of this loads in the Studio.
- `sanity/presentation/resolve.ts`: maps documents to URLs through `lib/routes.ts`, the single source of URL patterns (`/`, `/<page>`, `/blog/<slug>`, `/resources/<slug>`, `/courses/<slug>`). Update `lib/routes.ts` if the SEO plan changes these.
- Not enabled: Next.js Cache Components (`cacheComponents`). `defineLive` runs in its default (non-strict) mode. Revisit when pages are built.
