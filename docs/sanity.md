# Sanity setup

## One dataset and one Studio

All content lives in **production**: website settings, pages, articles, resources, courses, modules and lessons. The embedded Studio is at `/studio` with all document types in one navigation. Old `/studio/website/...` and `/studio/courses/...` links redirect to the unified Studio.

The dataset is selected only by `NEXT_PUBLIC_SANITY_DATASET` (default `production`). The separate courses dataset and read-token settings have been removed. `sanity/lib/courses-client.ts` reuses the same server client, with caching disabled for paid reads.

## Environment

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=<your-project-id>
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2026-12-01
SANITY_API_READ_TOKEN=<server-only-viewer-token>
```

Set the same variables on Vercel and redeploy. `SANITY_API_READ_TOKEN` is used for published website reads, previews and course reads. It is never exposed to a browser; `browserToken` stays false. The Studio uses the editor's own Sanity login.

## Visibility and paid content

A single dataset containing paid lesson bodies must be **private**. A public dataset exposes published documents through Sanity's API even if member routes enforce access. Changing dataset configuration in this repository does not change hosted visibility or purchase a plan. On inspection, production was public; no application content existed and no other dataset needed migration. Before publishing paid lessons, enable private visibility in Sanity Manage (requires a supporting plan). Do not upload paid content to a public dataset.

Server-side public projections expose only marketing fields. Member lesson bodies, playback IDs and download lookups still require Supabase entitlement checks. Mux playback is signed on the server. Sanity file assets remain publicly accessible by their CDN URL even with a private dataset, so paid downloads continue through the entitlement-checked streaming route; CDN URLs aren't sent to the browser.

See [Sanity dataset visibility](https://www.sanity.io/docs/content-lake/keeping-your-data-safe).

## Initial setup

Use the existing production dataset; do not recreate or overwrite it. Add local and production web origins to Sanity CORS with credentials for Studio preview. Create one Viewer token and set `SANITY_API_READ_TOKEN`. Add content through `/studio`; existing documents and IDs are preserved by this configuration change. No seed/import or hosted dataset mutation is performed automatically.

## Schemas

Located in `sanity/schemaTypes/`. Validate with `npx sanity schema validate --workspace production`.

- **Shared objects**: `accessibleImage` (image with **required alt text**, which rejects empty alt, file names and "image"/"photo"; editors can mark an image `decorative`, which renders `alt=""`, per SEO plan 5.5), `seo`, `link`, `richText`.
- **Page sections** (`sections/index.ts`): opening, text, image with text, offers, steps, testimonials, case studies, FAQs, speaking topics, events, latest articles, email signup, book a call, call to action. These describe content and purpose only, with no colour, layout or theme fields.
- **Website documents**: `siteSettings` (singleton: home page reference, navigation, footer, social links each with an `active` flag, default SEO), `page` (reserved slugs such as `home` are blocked, which fixes the duplicate `/home`), `post`, `author`, `category`, `testimonial` (required written `permissionToPublish`, plus permission date, source type, URL, date and notes), `caseStudy` (same permission gate), `faq`, `speakingTopic`, `event`, `freeResource` (landing page, Mailchimp tag (required), consent text, thank-you content, delivery file/path), `redirect` (from, to, permanent; validated and unique `from`).
- **Course documents**: `course` (title, slug, status, sales page fields, price display text, Stripe price id, buyer Mailchimp tag, ordered modules), `module` (ordered lessons), `lesson` (summary, body, video host + id, downloads).
- **Review flags**: `needsReview` on pages, posts, case studies, FAQs, free resources, courses and lessons. While it is on, publishing is blocked. This covers the intake rule that legal, licensing and financial content needs Anita's review.
- **Testimonials and case studies** can't be published until `permissionToPublish` is on. Front-end queries must also filter on `permissionToPublish == true`.

Course testimonials keep the existing compatible model: `offer: "course"` and a `courseSlug` string.

## Preview and Visual Editing

- `sanity/lib/client.ts`: server-only authenticated client, stega `studioUrl` → `/studio`.
- `sanity/lib/live.ts`: `defineLive` (`sanityFetch`, `SanityLive`), server token only.
- `app/(site)/layout.tsx`: renders `<SanityLive />` when configured, and `<VisualEditing />` plus an exit-preview link when draft mode is on. Studio routes are outside `(site)`, so none of this loads in the Studio.
- `sanity/presentation/resolve.ts`: maps documents to URLs through `lib/routes.ts`, the single source of URL patterns (`/`, `/<page>`, `/blog/<slug>`, `/resources/<slug>`, `/courses/<slug>`). Update `lib/routes.ts` if the SEO plan changes these.
- Not enabled: Next.js Cache Components (`cacheComponents`). `defineLive` runs in its default (non-strict) mode. Revisit when pages are built.
