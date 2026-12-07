# Project intake: Anita Lee Consulting

- **Client:** Anita Lee Consulting
- **Current site:** https://anitaleeconsulting.com (WordPress, live, do not modify)
- **Developer:** solo (project owner)
- **Intake date:** 2026-12-06
- **Scope:** Full redesign, move off WordPress, and a members-only course area

## Business

Anita helps healthcare professionals start, structure and scale their own businesses: practices, medspas, wellness and aesthetics. She also speaks and consults on leadership.

Brand message to keep: **"Align, Build, Create"**. Keep her existing brand and photography.

## Audience

- **Primary:** nurses, NPs, PAs, physicians, therapists and other clinicians who want to own a business. The homepage leads with clinicians.
- **Secondary:** event organizers and healthcare organizations. Speaking gets its own path.

## Goals, in priority order

1. Discovery calls booked, Clinician to CEO challenge registrations, course enrollments
2. Email signups, tagged by interest in Mailchimp
3. Anita can update the site and courses herself
4. Search visibility for healthcare-entrepreneur topics

## Public pages

- Home
- About
- Consulting
- Clinician to CEO (challenge)
- Courses: catalog, plus a sales page per course
- Speaking
- Resources: blog and free resources
- A no-navigation landing page per free resource
- Contact / Book a Call
- Shop: only if she has other products at launch

## Member pages

Sign in, password reset, member dashboard, course overview, lesson page, account and billing.

## Features

- Sanity editing with live preview: pages, posts, testimonials, case studies, FAQs, speaking topics, events, free resources, courses
- Signup forms: inline, footer, and one exit-intent or timed popup
- Mailchimp: tags, double opt-in, thank-you and delivery pages
- Booking: Calendly or Cal.com with intake questions (compare and recommend)
- Stripe checkout: challenge, courses, digital products. Buyers tagged in Mailchimp.
- Speaking inquiry form
- GA4 events: signups, bookings, purchases, enrollments, course completions
- Schema, sitemap, 301 redirects from every old URL

## Members-only course area

- Courses → modules → lessons (video, text, downloads)
- Members see only courses they bought or were granted
- Access granted only by a verified Stripe webhook, never the success page. Handle refunds; handle cancellations if subscriptions exist.
- Handle buyers with no account yet, and buyers who pay with a different email
- Lesson progress, resume where they left off, completion status
- Simple admin view for Anita: see members, grant and revoke access
- Anita adds and edits courses in Sanity without a developer
- Video host comparison (privacy controls, cost, ease of upload) with a recommendation
- Paid lesson text, videos and downloads protected on the server. Not readable via a public Sanity dataset or public file link.
- Member pages excluded from search engines and the sitemap
- **Not in v1:** community forums, live classes, graded tests, certificates, mobile app

## Free resources to create

- Clinician to CEO Startup Checklist (PDF)
- MedSpa Profit Calculator (interactive; results labeled as estimates)
- "Are You Ready to Own a Practice?" quiz that tags people by stage
- 5-email Mailchimp welcome series

Legal, licensing and financial content is marked for Anita's review.

## Stack

Next.js App Router (16.5.0 in this repo, upgraded from 16.2.4 for security advisories; read `node_modules/next/dist/docs/` before writing code), strict TypeScript, Sanity, Vercel. Supabase only for member accounts, course access and progress.

## Design

- Keep her brand, photography and "Align, Build, Create"
- Distinctive. No stock medical imagery, generic coach-site layouts or template sections.
- 3D only if it helps the message and stays fast on phones
- Member area: same brand, calmer, easy on a phone between shifts

## Known problems to fix

No email capture; no testimonials; empty shop (correction from research: the shop lists 3 faith/grief products — a journal, a tumbler and her book "Grieving with Grace"; only the cart is empty); dead social links; unclear offers; no blog; challenge signup sends people to Square; duplicate `/home` URL; missing alt text.

## Out of scope

New photography, paid ads, filming or writing course lessons. Flag anything beyond this list.

## Rules

- No colors, fonts, layouts or animation in code until a direction is approved
- Never invent testimonials, credentials, results, course content or prices. Use `[NEEDED: ...]`.
- Two agents never edit the same files at once
- Test accounts only. Missing keys → placeholders, listed for `.env.local`. Keys are never pasted in chat.
- Type check, lint and build after each phase. Small local commits.
- No push, no deploy, no changes to her live site or domain. (Reading public pages of the live site for research and the redirect inventory is allowed.)

## Phases

1. Planning track (research → SEO + analytics plans → 3 design directions) and foundation track (scaffold, Sanity, integrations doc, Supabase, unstyled routes, integrations in test mode, calculator/quiz logic). **STOP** for direction approval.
2. Copy, course sales page, member emails, free resources, welcome series; then full design spec. **STOP.**
3. Homepage and one lesson page. **STOP.**
4. Remaining pages, member area, styled calculator/quiz, integrations, tracking, schema, redirects.
5. QA, SEO and analytics review; access tests (signed out, member without course, member with course, refunded); direct URL/API attacks on paid content; fix and recheck; design log; launch checklist.

## Decision 2026-12-06: build without waiting on answers

The developer asked to start the build and reuse as much as possible from the WordPress site. The live site (read only, via its public REST API and pages) is the source for copy, photos, bio and credential statements, offers, testimonials, social links and brand colors/fonts. The extracted material lives in `content/wordpress/`. Whatever the site doesn't have stays `[NEEDED: ...]`. The design-approval gate before any styling is unchanged.

### Answered from the WordPress site (see `content/wordpress/inventory.md`)

- Challenge (on Square, no dates shown): General Admission $97, VIP $197 "includes live Q & A". **Confirm still current.**
- Brand: teal `#236672`, plum-black `#221825`, blue-grey `#8BA6B1`, aqua `#7FD9E4`, off-white `#F5F3F1`; Playfair Display + Source Sans 3; logo is a PNG seal (no vector, no favicon).
- Social: Facebook and Instagram links are `#` (dead); YouTube @anitaleeconsulting works; no LinkedIn.
- Testimonials: 3 on /shop (book/brunch, 2 via Amazon), none with documented permission. None for clinician offers.
- Credentials: none stated beyond "speaker, entrepreneur, and author" and "three decades in healthcare" (Square page).
- No blog posts exist.

## Open questions (missing from the brief)

Answers go here as they arrive. Work that doesn't depend on them proceeds with `[NEEDED: ...]` placeholders.

| # | Question | Blocks |
|---|----------|--------|
| 1 | Which courses exist at launch (names, prices, one-time vs subscription vs payment plan)? Is the challenge paid or free, live-dated or evergreen? | Stripe products, subscription handling, sales pages |
| 2 | Any other products at launch (decides whether Shop exists)? | Shop page, nav |
| 3 | Brand files: logo (vector), current colors/fonts if formal, photography originals with usage rights | Design directions use the live site until then |
| 4 | Real testimonials and case studies with permission to publish | Testimonial content (placeholders until then) |
| 5 | Credentials and bio facts Anita wants stated | About, schema |
| 6 | Existing Mailchimp audience: one audience or several, existing tags/groups to keep | Tag map |
| 7 | Does she already have Calendly, Cal.com, a video host, or Stripe? | Recommendations may defer to what she pays for |
| 8 | Who owns the service accounts (Sanity, Supabase, Vercel, Stripe, Mailchimp, video host)? Should be Anita's org, with you invited | Account setup before launch |
| 9 | Current social profiles that are live (to fix dead links) | Footer, schema `sameAs` |
| 10 | Privacy policy, terms of sale and refund policy: does she have them, or a lawyer to provide them? Stripe and Mailchimp effectively require them. **Not in the scope list** | Checkout, signup forms |
| 11 | WordPress export or admin access for the full URL list and blog/media (crawl of the public site is the fallback) | Redirect map completeness |

## Decisions 2026-12-06 (after phase 1)

- **Design direction: B · Full Circle** (recommended version: SVG/CSS rings, no WebGL; borrow A's stage chips in the hero and C's "booking a speaker?" link).
- **Bio:** use the WordPress About text and the "three decades in healthcare" line for now. Credentials stay `[NEEDED]` until Anita supplies them.
- **Challenge:** General Admission $97, VIP $197 (includes live Q&A). Confirmed current.
- **Testimonials:** use the 3 from the WordPress shop page (developer approved, 2026-12-06). They are about the book and brunch, so place them where that context is honest (About/speaking), not as proof of clinician business results. Amazon-sourced quotes keep their "via Amazon" attribution.
- **Photos:** all of her WordPress photos are approved for use, including the watermarked mic photo and the event photos with attendees.
- **Process:** phase 2 (copy + design spec) runs straight into phase 3 (homepage + one lesson page). Stop after phase 3 for feedback.
- **Developer is handling:** `.env.local` test keys, Docker/local Supabase, the tools-logic approval, downloads storage decision, Sanity/Mailchimp plans, challenge dates.
