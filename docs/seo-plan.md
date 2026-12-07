# SEO plan: Anita Lee Consulting rebuild

Written 2026-12-06 by the SEO strategist. Reads: `docs/intake.md`, `docs/research.md`, `content/wordpress/raw/` (read only), and read-only GETs of the live site. `content/wordpress/inventory.md` did not exist when I looked.

Rules followed: no invented search volumes, rankings or difficulty scores; no promise of rankings; nothing here is legal advice. `[NEEDED: ...]` marks facts only Anita can supply. Priority labels are **judgment** unless a source is named.

---

## 0. Decisions at a glance

| Topic | Decision |
|---|---|
| Positioning for search | Lead with the clinician-to-owner audience. Compete on identity and leadership plus honest regulatory framing, not on injector training or software. |
| Hardest limit | Anita's credentials are unknown (research 3). Every health-adjacent query is judged by trust. Ranking for them depends on the About page facts she approves. |
| Shop | Do not launch a shop. Retire the 3 faith/grief products with 410s. Optional single book page `/books/grieving-with-grace` only if she wants to keep selling it. Section 2.4. |
| No-nav free-resource pages | **Indexable and in the sitemap.** Thank-you and delivery pages are noindex and out of the sitemap. Section 5.1. |
| Trailing slash | None. Old URLs with slashes redirect. |
| `/home` | Live site already 301s `/home` to `/` (verified 2026-12-06). New site keeps a 301. |
| Blog URL | `/blog/[slug]`. Free resources at `/resources/[slug]`. |
| Redirects | `docs/redirects.csv`, 121 rows. Next.js `permanent: true` sends 308, not 301. Equivalent for search engines. If a literal 301 is wanted, use the proxy. 410 must also come from the proxy or a route handler, not `next.config` redirects. Check `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md` first (Next 16 name for middleware). |

---

## 1. Keyword research

### 1.1 Method and limits

- No keyword tool (Semrush, Ahrefs, Keyword Planner, Search Console) is connected. **I have no search volumes and I am not supplying any.** Columns below hold what I could observe: who occupies the top results on 2026-12-06 (via web search) and the intent they satisfy. "Competition signal" is a qualitative read of those results. It is an estimate, not a difficulty score.
- To get numbers: Google Keyword Planner (free with an Ads account), then Search Console after launch. The old site's Search Console history, if Anita grants access, shows what already gets impressions [NEEDED].
- Cluster priority is judgment, ranked by (a) fit with the offer ladder, (b) whether Anita can credibly answer without legal sign-off, (c) a realistic chance against the observed results.

### 1.2 Observed SERP evidence (2026-12-06)

| Query tested | Who appears | Read |
|---|---|---|
| "how to start a med spa as a nurse practitioner" | nurse.org, Moxie, CMF Group, Pabau, Zenoti, Vagaro, Ziviant, Thrive, WellnessLiving | Software vendors and large nurse publishers. Heavy competition. Answers are state-dependent (full practice authority vs MSO). Anita cannot win on a generic "how to" and should not try without credentials and attorney review. |
| "medspa profit calculator" | Vagaro, Zenoti, PatientNow, CareCredit, Boulevard, Spaledger, AmSpa | Mostly vendor tools built to lead to a sale. Several are product-margin only (PatientNow: product cost, no labor or overhead). Gap: a plain, whole-business estimate with clear assumptions. Moderate competition, winnable with a good tool page. |
| "nurse to entrepreneur transition leaving bedside" | nurse.org, Springer daily nurse, Rasmussen, nurse.com, Skool "Bedside to CEO-RN", podcasts | Editorial and anecdotal. Weaker commercial intent, strong identity theme that suits Anita. Moderate. |
| "healthcare leadership keynote speaker women nurse leaders" | SIGMA, NLN, ACHE, Cornell, RISE summit, individual credentialed speakers | Speaker bios with long credential lists and event pages. High competition for a speaker with no listed credentials. Bookings here come from referral and bureaus more than search. |
| "clinician to CEO" | McKinsey, AHA, Becker's, Kellogg, HealthManagement.org | Hospital-executive leadership. Different intent. The bare phrase will not belong to Anita. Own it only with qualifiers ("Clinician to CEO challenge", "medspa profit plan"). |

The "Clinician to CEO" name has a trademark question (research 5, Gap). Do a trademark search before spending on the brand.

### 1.3 Clusters

Funnel stage key: TOFU = awareness, MOFU = evaluating, BOFU = ready to act.

| ID | Cluster | Example queries (topics, not volumes) | Intent | Competition signal | Priority (judgment) | Maps to | Regulatory flag |
|---|---|---|---|---|---|---|---|
| A | Clinician starting a practice (NP, PA, physician, nurse) | "start a private practice as a nurse practitioner", "NP cash-pay practice startup", "credentialing timeline for a new practice" | Informational, TOFU/MOFU | High (vendors, nurse.org, associations) | High for angle, medium for rank | Blog posts 3, 4; `/clinician-to-ceo`; `/courses` | **Yes.** Scope and ownership vary by state. Write "what to ask", never "what you can do". Attorney review. |
| B | MedSpa business basics | "medspa startup costs", "medspa business plan", "medspa profit margin", "medical director agreement questions" | Informational and commercial investigation | High (Moxie, Zenoti, Vagaro, AmSpa) | High | Blog 2, 5, 7; calculator page; challenge | **Yes** for medical director, MSO/PC, who can own. Cost and margin figures need cited sources. No "average revenue" claims (research 8.4). |
| C | Tools and templates | "medspa profit calculator", "medspa startup checklist", "am I ready to open a practice quiz" | Tool-seeking, MOFU, strong email-capture intent | Moderate (vendor calculators, many narrow) | **Highest** | `/resources/medspa-profit-calculator`, `/resources/clinician-to-ceo-startup-checklist`, `/resources/practice-ownership-readiness-quiz` | Calculator labeled as estimate. Quiz must never say "you are ready/allowed". |
| D | Clinician entrepreneurship and identity | "nurse entrepreneur", "leaving bedside nursing to start a business", "employee to business owner mindset", "clinician burnout to business" | Informational, TOFU | Moderate (editorial, podcasts) | High | Blog 1, 6, 8; About; challenge | Low |
| E | Wellness and aesthetics business models | "wellness business for nurses", "aesthetic nurse business ideas", "therapist private practice startup" | Informational, TOFU | High for therapist startup (practice-software publishers dominate, my judgment), moderate for others | Medium; therapist content later | Blog 10; quiz | Medium (state licensing). Keep to model comparison. |
| F | Challenge and brand | "Clinician to CEO challenge", "medspa profit plan challenge", "5 day medspa challenge" | Navigational and transactional, BOFU | Low (branded) | High but small | `/clinician-to-ceo` | Event copy: no income promises |
| G | Healthcare leadership speaking | "healthcare keynote speaker", "women in healthcare leadership speaker", "nurse leadership speaker", "speaker for nurses week" | Commercial, B2B, BOFU | High (credentialed speakers, bureaus) | Medium. Expect bookings mostly via referral. Build the page properly anyway (cheap). | `/speaking` | Credentials, past events, fees [NEEDED] |
| H | Healthcare leadership consulting for organizations | "healthcare leadership consulting", "team facilitation for clinics" | Commercial, B2B | High, generic | Low | `/consulting` | Low |
| I | Brand and entity | "Anita Lee consulting", "Anita Lee speaker", "Anita Lee author Grieving with Grace" | Navigational | Common personal name, so collisions are likely (my judgment) | Medium, entity work in section 6 | Home, About | None |
| J | Grief and faith (existing shop) | "grief journal", "grieving with grace" | Informational/product | Not studied | **Do not target.** Off-strategy. | none (optional book page) | None |

### 1.4 Queries not to target (without Anita's review)

Anything that asks the site to give legal or state-specific advice:
- "Can an NP own a medspa in [state]" and any state-by-state ownership or CPOM pages. No programmatic state pages. If ever built, each needs attorney sign-off and a named reviewer.
- "How to get a medical director" as an instruction, "medical director matching", "MSO vs PC for [state]".
- "How much does a medspa owner make", "six-figure medspa", "medspa ROI", or any income or revenue-outcome claim (FTC exposure, research 8.4).
- Injectable or clinical how-to ("Botox training", "IV therapy protocols"). Anita's clinical qualifications are unverified.
- CE credit terms, unless an accredited provider approves.

Allowed framing: explain the terms, list questions to bring to a healthcare attorney and your board of nursing, link to primary sources (AmSpa, AMA, state boards), and show a visible "educational, not legal or financial advice" note plus a `Reviewed by` line once Anita's attorney has seen it.

---

## 2. Site architecture

### 2.1 URL map

Rules: lowercase, hyphens, no trailing slash, no dates in URLs, short slugs. Each page has one job.

| URL | Job and main intent | In nav | Index | In sitemap |
|---|---|---|---|---|
| `/` | Route clinicians to the challenge, a free resource or a call. Brand and navigational | Logo | yes | yes |
| `/about` | Who Anita is, her facts, her method. Entity page | Primary | yes | yes |
| `/clinician-to-ceo` | Register for the challenge. Cluster F | Primary (highlight) | yes | yes |
| `/courses` | Catalog | Primary | yes | yes |
| `/courses/[slug]` | Sales page per course | via catalog | yes | yes |
| `/consulting` | Hire Anita for 1:1 or organization consulting | Primary | yes | yes |
| `/speaking` | Book Anita to speak. Organizers. Inquiry form | Primary | yes | yes |
| `/resources` | Hub: free tools plus link to blog | Primary | yes | yes |
| `/resources/[slug]` | One free resource, **no site nav**, one CTA. Cluster C | none (linked from hub, posts, home) | yes | yes |
| `/blog` | Blog index (paginated `/blog/page/2`) | Footer, hub | yes | yes |
| `/blog/[slug]` | Article | via index | yes | yes |
| `/book` | Book a discovery call (calendar plus intake questions) | CTA button | yes | yes |
| `/contact` | General inquiry, email, phone | Footer | yes | yes |
| `/privacy`, `/terms`, `/refund-policy`, `/disclaimer` | Legal. `/disclaimer` = educational, not legal/financial advice | Footer | yes | yes |
| `/thanks/[slug]` | Post-signup, post-purchase, delivery | none | **noindex** | no |
| `/sign-in`, `/reset-password` | Member auth | Footer link "Member sign in" | **noindex** | no |
| `/members/**`, `/account` | Dashboard, courses, lessons, billing | auth | **noindex, disallowed** | no |
| `/studio` | Sanity Studio | none | **disallowed** | no |
| `/api/**` | Webhooks, forms | none | **disallowed** | no |
| `/blog/feed.xml` | RSS (optional) | none | n/a | no |
| `/books/grieving-with-grace` | Optional, only if kept | Footer | yes | yes |
| `/shop` | Not built | | | |

Notes:
- **Why `/book` and `/contact` stay separate:** different jobs. `/book` converts leads into calls; `/contact` serves vendors, press, existing clients. Old `/contact/` maps to `/contact`. Speaking inquiries use the form on `/speaking`, not a third page.
- `/blog/topic/[cluster]` hub pages: build only when a cluster has five or more published posts. Until then no topic or tag archives (thin pages). Never create tag pages.
- No location pages. Anita has no public address and the business is not location-dependent (section 6.3).
- Slugs for free resources are working names. Keep them keyword-plain: `medspa-profit-calculator`, `clinician-to-ceo-startup-checklist`, `practice-ownership-readiness-quiz`. Avoid "ready to own a practice" as the *title claim*; "Are You Ready" is her quiz name, but the page must describe it as a self-reflection tool.
- Course slugs come from Sanity and are permanent once published. Changing a slug requires a redirect entry. Add this to the studio guidance.

### 2.2 Internal linking

- **Hub and spoke.** Each cluster has a pillar (a courses page, the challenge, or a resource) and posts link up to it. Every post has: one contextual link to its resource or challenge, one to a related post, and a closing CTA block.
- **Every free-resource page** links to `/resources` only through a small "back" link. It has no site nav on purpose.
- **Every service page** (`/consulting`, `/courses/[slug]`, `/clinician-to-ceo`, `/speaking`) links to `/book` or its own form, to `/about` (credibility), and to two relevant posts or resources.
- **Home** links to all primary pages plus the challenge and one free resource. Keep the homepage to the first-level pages only.
- Use descriptive anchors ("medspa profit calculator", not "click here"). Do not repeat exact-match anchors mechanically.
- **Orphan rule:** every indexable page must be linked from at least one other indexable page. The sitemap does not replace links. Build a check for it into the launch crawl.
- Related-post blocks come from the CMS (same cluster), not random.

### 2.3 Breadcrumbs

Visible breadcrumb trail plus `BreadcrumbList` schema (markup must match the visible trail) on: `/courses/[slug]`, `/blog` pages, `/blog/[slug]`, `/resources` hub and legal pages. Not on Home, top-level pages, or the no-nav resource landing pages (no visible trail, so no schema). Trails:
- Home > Courses > [Course]
- Home > Blog > [Post] (optionally cluster name once topic hubs exist)

### 2.4 Shop recommendation

Findings (research 2.2, 2.3 and the WP API): 3 products (29-11 Speaks Journal $11.99, Tumbler $24.99, "Grieving with Grace" $19.99), 3 product categories in the sitemap, 21 product tags in the sitemap (many misspelled: "encourangement"), faith/grief themed, no reviews, unexplained "29-11 Speaks" brand, intake says "Shop only if she has other products at launch."

Recommendation:
1. **No `/shop` at launch.** It would dilute a clinician-first site, and a handful of faith/grief merchandise items send mixed signals to the target visitor and to search engines.
2. The journal and tumbler: 410 (Gone), unless Anita sells them elsewhere, then 301 to that page. [NEEDED]
3. The book "Grieving with Grace" is a real credential point (she is its author, and Person schema can say so). Two choices for Anita:
   - A. Retire the product URL (default in the CSV: 410).
   - B. Keep a single page `/books/grieving-with-grace` linked from the About page footer, not the main nav, with a buy link to wherever she fulfils it. Use Book/Product schema with a price only if shown on the page. 301 the old product URL to it.
4. Product category and tag archives: 410 either way. They are thin and the tags are keyword stuffing ("goal-setter gift", "encourangement").
5. If she later has clinician-relevant digital products, sell them from `/courses` or `/resources`, not a separate shop.

---

## 3. Metadata templates

Limits are guidance: title about 50 to 60 characters, description about 140 to 160. Do not pad. Brand suffix ` | Anita Lee Consulting` is dropped when the title would exceed about 60 characters. Use Next.js `generateMetadata` with the Sanity SEO fields as overrides (title, description, OG image, noindex toggle). Defaults come from these patterns.

| Page type | Title pattern | Description pattern | Example (draft; wording needs content-writer and Anita) |
|---|---|---|---|
| Home | `Anita Lee Consulting: Help for Clinicians Who Want to Own a Business` | One sentence on who it is for plus the three entry points | "For nurses, NPs, PAs, physicians and therapists building a practice, medspa or wellness business. Start with the Clinician to CEO challenge or book a call." |
| About | `About Anita Lee | Speaker, Author, Business Consultant` | Facts only, from approved bio | Only after bio is approved [NEEDED: credentials] |
| Challenge | `Clinician to CEO: The MedSpa Profit Plan Challenge` | Who, length, price or free, dates if any | "A 5-day challenge for healthcare professionals starting, structuring or scaling a medspa, wellness or aesthetics business." (from live site; confirm) |
| Course | `{Course name}: Course for {audience} | Anita Lee` | What it covers, format, who it is for | Never state results, CE, or income [NEEDED: Q1] |
| Courses index | `Courses for Clinicians Building a Business` | List the topics | |
| Consulting | `Business Consulting for Clinicians and Healthcare Teams` | Services, who for | Rewrite from the generic "organizations" copy (research 2.2) |
| Speaking | `Healthcare Leadership Speaker | Anita Lee` | Topics, formats, "request availability" | Add topics, past events only if real |
| Resource page | `{Resource name}: Free {format} for {audience}` | What you get, one line on how it is used | "Free medspa profit calculator. Estimates only; not financial advice." |
| Resources hub | `Free Resources for Clinician Entrepreneurs` | | |
| Blog index | `Blog: Business Guidance for Clinician Entrepreneurs` | | page 2+: `... (Page 2)` |
| Post | `{Answer-style headline}` (50 to 60 chars, no suffix if long) | The one-sentence answer plus what the reader will get | |
| Book / Contact | `Book a Discovery Call | Anita Lee Consulting` / `Contact Anita Lee Consulting` | | |
| Legal | `Privacy Policy | Anita Lee Consulting` etc. | Short, factual | |
| Thank-you, member, auth | `noindex`; titles functional only | none required | |

Other metadata rules:
- One H1 per page, matching the page's main intent and written for humans, not copied from the title tag.
- Public pages explicitly emit `twitter:card=summary_large_image`, page-specific titles and descriptions, matching Open Graph metadata, and image alt text through `pageMetadata`. A custom Sanity SEO image overrides the shared branded 1200×630 JPEG at `/social/anita-lee-consulting.jpg`; its editable source is the adjacent SVG. No Twitter handle is invented. Set `NEXT_PUBLIC_SITE_URL` to the real public origin in Vercel before building so crawler image URLs and canonical URLs resolve correctly. Verify with Twitterbot server HTML after deployment; localhost previews cannot be fetched by X.
- `metadataBase` set to the production origin. All canonicals and OG URLs absolute.
- Duplicate titles or descriptions across indexable pages are a launch-blocker in the crawl.
- Do not use the current boilerplate ("Home - Anita Lee Consulting", `Strategic Insight for Growth and Leadership`) as description text. The live homepage meta description is a scrape of body text.

---

## 4. Schema plan

Use JSON-LD, rendered server-side in the page. Only facts visible on the page or already approved by Anita go in. No ratings, review or aggregateRating anywhere unless real, consented, attributable reviews are shown on that page (research 8.5). Validate with Google's Rich Results Test and Schema.org validator before launch.

Site-wide (in the root layout):
- `WebSite` with `name` and `url`. (No SearchAction: there is no site search.)
- `ProfessionalService` for **Anita Lee Consulting**: `name`, `url`, `logo` (the existing logo), `description`, `email` info@anitaleeconsulting.com, `telephone` (the live contact page shows one: confirm she wants it public [NEEDED]), `founder`/`employee` pointing at the Person `@id`, `sameAs` (only profiles verified live: YouTube `youtube.com/@anitaleeconsulting` is listed, Instagram and Facebook unconfirmed [NEEDED: intake Q9]). **No `address`** unless she provides one. Use `areaServed` only if she states it. Do not use `LocalBusiness` with a made-up address.

| Page | Schema |
|---|---|
| Home | `WebPage`; references Organization and Person by `@id` |
| About | `AboutPage` + `Person` (Anita Lee): `name`, `jobTitle` (the About page says "speaker, entrepreneur, and author"), `image`, `worksFor`, `sameAs`, `author` of the book if the book is listed, `knowsAbout` only for topics the page covers. **No `alumniOf`, `hasCredential`, `award` until Anita supplies and approves them.** |
| Consulting | `Service` (provider = Organization). No `offers` or price unless shown. |
| Speaking | `Service`/`WebPage`. Add `Event` per past/upcoming talk only when dated with a real venue. Do not mark up fees. |
| Clinician to CEO | If it has a real start date: `Event` (`name`, `startDate`, `endDate`, `eventAttendanceMode`, `location` or `VirtualLocation`, `organizer`, `offers` with price and availability, or `isAccessibleForFree`). **If evergreen with no fixed dates, do not use Event** (Google requires dates). Use `Service` or `Course`-less `WebPage` with `Offer` only if the price is shown. [NEEDED: intake Q1] |
| Courses index | `CollectionPage` with `ItemList` of courses |
| Course page | `Course`: `name`, `description`, `provider` (Organization). Add `offers` (price, currency, `url`) only if the price is on the page. `hasCourseInstance` only for cohort or dated courses. No `aggregateRating`. No "CE credits". |
| Blog index | `CollectionPage` / `Blog` |
| Post | `BlogPosting`: `headline`, `datePublished`, `dateModified` (real), `author` = Person (named, linked to `/about`), `publisher`, `image`, `mainEntityOfPage`, `reviewedBy` only when a named professional has actually reviewed it. Add `BreadcrumbList`. |
| Free resource | `WebPage`. The calculator page can also use `SoftwareApplication`/`WebApplication` (`applicationCategory` "BusinessApplication", free `Offer` price 0). Skip if it adds nothing. Not a `Product`. |
| FAQs | `FAQPage` **only where Q&As are visible on the page and written by Anita.** Note: since 2023 Google shows FAQ rich results only for well-known government and health sites, so expect no visual gain. Value is clarity for AI answer engines. Low priority. |
| Contact | `ContactPage` |
| Book | `WebPage` |
| Legal | `WebPage` |
| Book page (if kept) | `Book` or `Product`: `name`, `author`, `offers` (price, currency, availability) from the page. No rating. |
| Testimonials / case studies | `Review` with `itemReviewed` only if real, consented, attributed and visible. Never aggregate across self-collected quotes into `aggregateRating`. The existing "testimonial" on `/consulting` is attributed to Anita herself and must not be marked up. |

Implementation notes: one helper that builds JSON-LD from Sanity data so markup cannot drift from page content; one `@id` per entity (e.g. `https://anitaleeconsulting.com/#organization`, `/about#person`).

---

## 5. Technical SEO

### 5.1 Sitemap rules

`app/sitemap.ts` generated from Sanity plus static routes. Submit `https://anitaleeconsulting.com/sitemap.xml` (same path as the old index, so the GSC property needs only a resubmit).

Include: `/`, `/about`, `/clinician-to-ceo`, `/courses`, `/courses/*`, `/consulting`, `/speaking`, `/resources`, `/resources/*`, `/blog`, `/blog/*`, `/book`, `/contact`, legal pages, optional book page. `lastmod` = the real content `_updatedAt` from Sanity, not build time. Omit `priority` and `changefreq` (Google ignores them).

Exclude: `/members/**`, `/account`, `/sign-in`, `/reset-password`, `/studio`, `/api/**`, `/thanks/**`, any draft or preview URL, any page with a noindex flag.

**No-nav landing pages (decision): include them.** Reasons: (1) they are the best match for tool-seeking queries (cluster C: calculator, checklist, quiz); a page with its own title, H1, explanatory copy and tool is a valid search result. (2) They are linked from the hub, home and posts, so they are not orphans. (3) The pages need real text: what it is, who it is for, what you get, limits (estimates, not advice). A form-only page with no text would be thin and is not acceptable. Rule for Sanity: a resource landing page cannot be published without a body of at least a few paragraphs. If a particular landing page is only for paid-ad traffic or has no unique content, flag it `noindex` and omit it from the sitemap. **Thank-you and delivery pages:** noindex, not in the sitemap, not linked from any public page, download links tokenized.

### 5.2 robots.txt

```
User-agent: *
Disallow: /api/
Disallow: /studio
Disallow: /members/
Disallow: /account

Sitemap: https://anitaleeconsulting.com/sitemap.xml
```

- Do **not** disallow `/thanks/` or `/sign-in`: Google must be able to fetch the page to see its `noindex`. Those pages are also not linked publicly.
- Do not disallow `/_next/` or CSS/JS (Google needs them to render).
- Block preview and draft URLs with a header, not robots alone.
- Staging and Vercel preview deployments: `X-Robots-Tag: noindex` on every non-production host (check `VERCEL_ENV`). Verify production does not inherit it. This is the most common launch failure.
- Decide AI crawler policy with Anita (GPTBot, Google-Extended, CCBot, ClaudeBot, PerplexityBot). Default recommended: allow, since the goal is discoverability and the free content is meant to be found. Paid lesson content is protected by auth, not robots.

### 5.3 noindex and headers

- `noindex, nofollow` (meta and `X-Robots-Tag`) on: `/members/**`, `/account`, `/sign-in`, `/reset-password`, `/thanks/**`, search or filter result pages, preview.
- Paid content must never render for logged-out users (intake). Noindex is not a security control.
- Pagination is indexable (`/blog/page/2` self-canonical). No `noindex` on page 2+.

### 5.4 Canonical rules

- Every indexable page has a self-referencing absolute canonical on the production host.
- Host: choose apex `anitaleeconsulting.com` (current live canonical is the apex). `www` 301s to apex. HTTP 301s to HTTPS (Vercel does this).
- No trailing slash. Next.js redirects `/about/` to `/about`; keep this default and make sure `trailingSlash` stays false.
- Strip tracking parameters (`utm_*`, `fbclid`, `gclid`, `mc_*`) from canonicals. Pages that vary only by query string canonicalize to the clean URL.
- Calculator/quiz result states: same URL, no new indexable URLs per result.
- Case: lowercase only; 301 or 404 uppercase variants.
- `/home` gets a 301 to `/` (live site does the same). Do not build a `/home` route.
- Also consolidate `/privacy-2` and `/terms-2` (they return 200 duplicates on the live site).

### 5.5 Image alt policy

- Every content image has meaningful alt text describing what is shown and why it is there, written in Sanity as a required field (block publish without alt, or mark `decorative: true`, which outputs `alt=""`).
- Logo: alt "Anita Lee Consulting" (the live logo has none). Portraits: name the person and the context ("Anita Lee speaking at a brunch event for women"). Do not stuff keywords.
- No alt text on purely decorative images, and no text baked into images; the challenge promo graphic must have its text repeated in HTML.
- File names descriptive and lowercase. The live site has stock-photo numeric names (e.g. `2214304196.jpg`) and generic alt text such as "Executive team discussing strategy". The research found the stock-looking images and the intake wants no stock; do not carry them over.
- Use `next/image` with explicit width and height, `sizes`, AVIF/WebP, and `priority` only on the single LCP image.

### 5.6 Core Web Vitals budgets (mobile)

Targets measured at the 75th percentile on mobile field data (Google's published "good" thresholds): **LCP at or under 2.5 s, INP at or under 200 ms, CLS at or under 0.1.** Lab budgets below are my own working limits for build checks, not Google rules:

| Budget | Limit |
|---|---|
| Lighthouse mobile performance on key templates (home, post, course, resource) | at least 90, simulated slow-4G profile |
| LCP image | one per page, at most about 150 KB, preloaded, no lazy load, no carousel |
| JavaScript on marketing pages | about 170 KB gzipped first load or less. Check `next build` output and `@next/bundle-analyzer`. |
| Fonts | at most 2 families, `next/font`, `font-display: swap`, subset woff2 |
| Third parties (GA4, Mailchimp, booking embed, Stripe, video) | load after interaction or idle; booking widget only on `/book`; Stripe only on checkout; **video lazy-loaded behind a poster** |
| Popup (exit-intent or timed) | no layout shift, no render until after load, never in the first screenful for first pageview, easy dismiss. Intrusive interstitials harm mobile experience. |
| 3D (if approved) | not on the LCP path; static fallback; disable on `prefers-reduced-motion` and low-power devices |
| Layout shift | reserve space for images, embeds, forms, cookie bar |

CI: Lighthouse CI on the 4 templates; real-user data from Vercel Speed Insights or CrUX once traffic exists.

### 5.7 Other technical items

- Server-render all indexable content. Content must be in the HTML response, not behind client-only fetches. Check "view source" for the H1, body and JSON-LD.
- 404 page: useful (links to home, blog, resources), returns real 404 status. Gone URLs return 410.
- Redirect chains: none. Every old URL in the CSV goes straight to its final destination. No redirects to a redirect.
- Hreflang: not needed, English only.
- Security headers and HTTPS: Vercel default; add HSTS.
- Accessibility overlaps SEO (headings in order, focus states, landmarks, link text).
- RSS at `/blog/feed.xml` optional. Add `<link rel="alternate">` if shipped.
- Structured heading rules: one H1, H2 per section, H3 nested.
- Link `rel`: external links normal; user-generated links none exist.
- Preview mode (Sanity live preview) must be disabled and noindexed on production for logged-out users.
- Analytics tags must not block rendering. Consent: see attorney note, section 8.8 of the research.

---

## 6. AI search and entity clarity

AI answers draw on pages that state who, what, where and how plainly, and on facts that agree across sources. Nothing here promises citations.

### 6.1 Entity facts

One canonical description, reused word for word wherever Anita is described (About, footer, schema, social bios, speaker one-sheet, Google Business Profile if any):

> Anita Lee Consulting helps healthcare professionals start, structure and scale their own businesses, including practices, medspas, and wellness and aesthetics businesses. Anita Lee also speaks and consults on leadership.

(derived from the intake; she must approve.) The About page opens with a short factual block that the content-writer fills from her approved facts: full name as published, what she does, who she serves, how long, credentials, where she has spoken, her book, how to contact her. **No credential, employer, result or number appears unless she supplies it** (research 3). Every claim should be checkable: a link to the event, the book listing, the publisher.

### 6.2 Direct-answer content

- Posts open with a 40 to 60 word direct answer to the headline question, then detail. Use question-style H2s where people really ask them.
- Define terms on first use (MSO, PC, CPOM, scope of practice, full practice authority) in plain language with a link to a primary source.
- Show named authorship (Anita Lee, linked to `/about`), published and updated dates, and "reviewed by" when an attorney or other professional reviewed. State limits: "this is educational, not legal advice".
- Facts must be checkable: cite sources inline (AmSpa, AMA, state boards, Dermatology Times examples in research 4.2). Prefer primary sources. Numbers without a source are removed.
- Short FAQ block (visible, written by Anita) on the challenge, each course and speaking pages, marked up as FAQPage.
- Comparison honesty: a post such as "how to read a bootcamp sales page" should be fair and specific, not name-and-shame.

### 6.3 Consistent NAP and profiles

- Name: "Anita Lee Consulting" everywhere (also "Anita Lee" for the person). Email info@anitaleeconsulting.com and the phone number from the live contact page (confirm both are intended public [NEEDED]). **Address: none published; do not invent one.** If she has a registered mailing address she wants public, add it; otherwise schema omits it.
- Same description, same logo, same links on: site footer, schema `sameAs`, YouTube, Instagram, Facebook, LinkedIn (live ones only, [NEEDED: Q9]), Google Business Profile if applicable, Mailchimp footer, Stripe receipts, Calendly/Cal.com page.
- Google Business Profile: only worthwhile if she has a storefront or service-area business with customer contact in a defined area. If she is an online/remote consultant it is not appropriate as a storefront listing. [NEEDED: does she meet clients in person; does she want a service-area profile?]. No location pages; nothing unique to say per city.
- Claim a Google Knowledge Panel only if it appears.
- Common-name risk ("Anita Lee"): always pair with "Anita Lee Consulting" and the topic in titles and headings; use Person `sameAs` to anchor.

### 6.4 llms.txt (optional)

Recommend: **add one, low priority, 30 minutes of work.** It is a plain Markdown file at `/llms.txt` summarizing the site and linking key pages (About, challenge, courses, speaking, best posts). No major search engine has confirmed it as a ranking or retrieval signal, so expect no measurable effect; the case is that it costs almost nothing, helps some developer and agent tools, and forces the team to write the one-paragraph entity description. Generate it from Sanity so it cannot go stale. Never list members-only URLs in it. Do not treat it as a substitute for crawlable HTML.

---

## 7. Starter content calendar: 12 posts

Titles and angles only. Priority by business value (judgment). Publish roughly one per week, or two per week in the first month if Anita can review quickly. Every post needs **a named author, one CTA to a free resource or the challenge, and a legal-review flag where marked.** Once the first posts exist, retest the query ideas in Search Console before commissioning more.

| # | Working title | Cluster | Angle | Funnel and CTA | Review |
|---|---|---|---|---|---|
| 1 | From Clinician to CEO: the shift nobody trains you for | D / F | Identity and leadership. Why great clinicians struggle as owners, in Anita's voice. Anchor post for the brand. Uses her line "You know how to care for patients. Now it's time to learn how to build the business." | TOFU. CTA: challenge | Anita |
| 2 | Medspa startup costs: the categories to price before you quit your job | B | A worksheet of cost categories, no invented dollar figures. Sources for ranges only where cited. | MOFU. CTA: Startup Checklist | Anita, attorney for insurance and legal costs |
| 3 | Who can own a medspa? Questions to ask your attorney and your board of nursing | A / B | Explains CPOM, MSO and full practice authority as terms. Gives questions, not answers. Links to AmSpa and boards. | MOFU. CTA: readiness quiz | **Attorney required** |
| 4 | The first 90 days of a new practice: cash flow while credentialing catches up | A | Credentialing timelines (cited, Dermatology Times in research 4.2) and what overhead keeps running. | MOFU. CTA: Profit Calculator | Anita, attorney for any billing claims |
| 5 | How medspa profit works: revenue, margin and the numbers owners should know | B / C | Plain-language walk-through that mirrors the calculator. Assumptions explicit; estimates only. | MOFU/BOFU. CTA: Profit Calculator | Anita; no income claims |
| 6 | Leaving the bedside: how to tell if you are ready, and what "ready" does not mean | D | Decision framework; staged exit. Cites staged "start small" guidance generally; no legal "you may" claims. | TOFU. CTA: readiness quiz | Anita |
| 7 | Medical director agreements: what to ask before you sign | B | Question list, red flags. No "we can match you". | MOFU. CTA: Startup Checklist | **Attorney required** |
| 8 | Charging what you are worth without apologizing: pricing as a new owner | D / B | Mindset plus pricing basics. No revenue promises. | MOFU. CTA: challenge | Anita |
| 9 | Hiring your first team member as a clinician-owner | H / D | Leadership content for the secondary audience; hiring rules vary by state (state it). | MOFU. CTA: book a call (consulting) | Anita; employment law caution |
| 10 | Medspa, wellness practice or private practice: choosing a model | E | Comparison framework with trade-offs. Shows her breadth. | TOFU/MOFU. CTA: quiz | Anita; licensing caution |
| 11 | How to book a speaker for a healthcare event: what organizers should ask for | G | Written for organizers (planners want video, topics, testimonials: research 7). Targets the secondary audience. | BOFU. CTA: speaking inquiry | Anita; only real specifics |
| 12 | How to read a clinician-business course or bootcamp sales page before you buy | A / F | Red flags: fake timers, unsubstantiated income claims, no refund, no syllabus (research 5 and 10). Shows her values. Names no competitor. | MOFU. CTA: challenge or course page | Anita |

Ranking logic: 1, 5 and 3 first (brand anchor, the tool that captures email, and the highest-demand question in a safe frame); 2 and 4 next; 7 only after attorney review; 11 can slot earlier if speaking is a revenue priority.

---

## 8. Launch and post-launch checklist

### Before launch (staging)
- [ ] Crawl staging (Screaming Frog, or `curl` script) with noindex still on. List: status codes, titles, descriptions, H1s, canonicals, duplicates, orphans, images without alt, broken links.
- [ ] `docs/redirects.csv` implemented. Test **every row** (script: request old URL, assert status and `Location`, assert final destination returns 200 with no chain). Include both slash and no-slash variants, and the query-string rows.
- [ ] 410s return 410 (not 404, not a soft 404 page returning 200).
- [ ] Check no page returns 200 with "not found" content.
- [ ] Rich Results Test and Schema validator on each template; confirm no fake rating, no empty fields.
- [ ] Production env: no `noindex` header, correct `metadataBase`, correct sitemap host, robots as in 5.2. Preview and staging do carry noindex.
- [ ] `/members`, `/account`, `/sign-in`, `/thanks/*` noindex; logged-out access to paid content fails.
- [ ] View source on each template: H1, body and JSON-LD are in server HTML.
- [ ] Core Web Vitals lab budget met on mobile (5.6).
- [ ] Legal pages rewritten (privacy, terms, refund policy, disclaimer) and linked in the footer. [NEEDED: Q10, attorney]
- [ ] Every item marked "Attorney required" or `[NEEDED]` is cleared or hidden.
- [ ] GA4 events firing (see the analytics plan); tags do not block rendering.
- [ ] Alt text: zero images missing it (decorative marked `alt=""`).

### Launch day
- [ ] Domain cutover (done by the owner, outside this plan). Remove old WordPress sitemap files.
- [ ] Verify the Search Console property. **Domain property via DNS** is best, so it covers http/https and subdomains. Add the owner and developer.
- [ ] Submit `https://anitaleeconsulting.com/sitemap.xml`. Delete the old child sitemaps in GSC afterwards.
- [ ] URL Inspection on `/`, `/about`, `/clinician-to-ceo`, `/speaking`, one course, one post; request indexing for the top few (limited quota).
- [ ] Re-run the redirect test against production.
- [ ] Bing Webmaster Tools: import from Search Console. Submit sitemap.
- [ ] Confirm robots.txt and sitemap are live at the production host.
- [ ] Check live site "site:anitaleeconsulting.com" for stray staging URLs.
- [ ] Update off-site links she controls: YouTube, Instagram, Facebook, LinkedIn, Mailchimp footer, Square (replaced), email signature, Google Business Profile if any.

### Weeks 1 to 4
- [ ] Daily week 1, then weekly: GSC Pages report ("Not found 404", "Soft 404", "Crawled, not indexed", "Excluded by noindex" should only list intended pages). Vercel logs for 404s, rank them by hits, and add a redirect for any real old URL missed.
- [ ] Check old-URL impressions in GSC (page and query) to find old queries that the new pages do not answer.
- [ ] Keep the 301s for at least 12 months (Google's guidance), longer if inbound links remain.
- [ ] Confirm the Core Web Vitals report fills in after enough field data (about 28 days of CrUX data).
- [ ] Check Mailchimp, Stripe and booking links all point at the new URLs.
- [ ] Add a visible "last updated" practice for posts, and start the calendar (section 7).

### Ongoing
- [ ] Monthly: GSC queries and pages by cluster; rewrite titles on pages with impressions and low click-through; consolidate posts that compete for the same query.
- [ ] Quarterly: re-check regulatory content (state rules change); update `dateModified` only on real changes. Crawl for broken links and orphan pages.
- [ ] Add real testimonials with consent when they exist (Review schema only then).
- [ ] When 5 posts exist in a cluster, build a topic hub.
- [ ] Reassess keyword priorities with real impressions data instead of the judgment labels in this plan.

---

## 9. Needs Anita's input (SEO-relevant)

1. Credentials and bio facts, the single biggest ranking and trust factor (intake Q5).
2. Challenge: free or paid, price, dates or evergreen (decides Event schema vs not).
3. Shop decision: retire all, or keep the book at `/books/grieving-with-grace`.
4. Which phone number and email are public; which social profiles are live; does she meet clients in person (decides Google Business Profile).
5. Whether she will have an attorney review the "Attorney required" posts and the disclaimer.
6. Trademark check on "Clinician to CEO".
7. Speaking: topics, past events, demo video, fee approach.
8. AI-crawler policy preference (default: allow).
9. Old Search Console and Analytics access, to find which old URLs have traffic or links.
