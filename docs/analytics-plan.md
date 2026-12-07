# Analytics plan: Anita Lee Consulting

Plan mode, written 2026-12-06. Inputs: `docs/intake.md`, `docs/research.md`. `docs/integrations.md` did not exist when this was written, so Stripe, Mailchimp and booking details below are assumptions to reconcile with it. `docs/seo.md` was also absent. Nothing here has been implemented or tested. Items marked **[code]** are developer work, **[owner]** are Anita (or the account owner), **[legal]** need her lawyer.

---

## 1. Goals and measures

Primary goal (intake goal 1): **qualified conversations and paid starts**, meaning discovery calls booked, Clinician to CEO challenge registrations and course enrollments. These three are the key events (conversions).

At most 3 supporting measures:

| # | Measure | Intake goal | Why it matters |
|---|---------|-------------|----------------|
| S1 | Email signups, split by interest tag and `form_location` | 2 | Feeds the ladder. Shows which resource and which placement builds the list. |
| S2 | Course engagement: lesson completion rate and course completion rate among enrolled members | (course value, supports refunds and word of mouth) | Tells Anita whether buyers use what they bought. |
| S3 | Organic visibility: Search Console clicks and impressions for healthcare-entrepreneur queries, and organic-landing sessions that reach a key event | 4 | Measured in Search Console, not GA4. The two tools count differently; do not expect them to match. |

Goal 3 (Anita edits the site herself) is not an analytics goal and is not measured here.

Mapping of the offer ladder to events: free resource (`generate_lead`) -> email confirmed (Mailchimp, not GA4) -> challenge (`challenge_register` / `purchase`) -> course (`purchase` + `course_enroll`) -> call (`book_call`).

[NEEDED: intake Q1. Whether the challenge is free or paid decides whether `challenge_register` is a `sign_up`-style lead event or a `purchase`. Both designs are specified below; build the one that matches the answer.]

---

## 2. GA4 event taxonomy

Naming: snake_case, GA4 recommended names where they fit, custom names otherwise. Max 40 characters. Parameters use registered custom dimensions (section 7). No parameter ever contains an email, name, phone number, free text or health information.

### 2.1 Event table

Where: **C** = client (browser, after consent), **S** = server via Measurement Protocol (MP). "Key" = marked as a key event in GA4. Keep key events to the list marked Yes; GA4 allows 30 and fewer is more readable.

| Event | Trigger | Parameters | Key | Where | Question it answers |
|-------|---------|-----------|-----|-------|---------------------|
| `page_view` | Every route change (App Router needs manual handling, see 9.2) | automatic (`page_location`, `page_title`) | No | C | Which pages are seen, from which source? |
| `generate_lead` | Email signup accepted by our API (single opt-in submit, before Mailchimp double opt-in confirmation) | `form_location`, `lead_source` (resource slug or `newsletter`), `interest` (tag key), `value` omitted | **Yes** (lead) | C on success response. Optional S backup is not needed: Mailchimp is the record of truth. | Which placements and resources build the list? |
| `sign_up` | Member account created in Supabase (first successful account creation) | `method` (`email`), `signup_context` (`purchase` / `invite` / `direct`) | No | S from the account-creation route handler, or C on the confirmed redirect | How many buyers actually create an account? |
| `login` | Member sign-in succeeds | `method` | No | C | Are members coming back? (Low priority; skip if noisy.) |
| `view_item` | Course sales page or challenge page viewed | `item_id`, `item_name`, `item_category` (`challenge` / `course` / `consulting`), `value`, `currency` | No | C | Which offers get attention? |
| `begin_checkout` | Visitor clicks Buy and our server creates the Stripe Checkout Session | `items[]`, `value`, `currency`, `checkout_session_ref` (our own random ref, not the Stripe id) | No | C on click. | Where do people drop between sales page and payment? |
| `purchase` | Stripe `checkout.session.completed` with `payment_status = paid` (or `checkout.session.async_payment_succeeded`), verified by webhook signature | `transaction_id` (Stripe PaymentIntent or Session id), `value`, `currency`, `items[]` (`item_id`, `item_name`, `item_category`, `price`, `quantity`), `coupon` if any | **Yes** | **S** (primary). Do not also send from the browser success page. | Revenue and what sells. |
| `refund` | Stripe `charge.refunded` verified by webhook | `transaction_id` (same as the purchase), `value`, `currency`, `items[]` for a full refund | No (report on it, not a conversion) | **S** | Refund rate by offer. |
| `challenge_register` | Challenge registration completed. If paid: same webhook as `purchase`, send both events. If free: on form success. | `challenge_id` (slug), `cohort` (e.g. `2027-02`) , `paid` (`true`/`false`) | **Yes** | **S** if paid (from webhook); **C** if free | Primary goal 1b. |
| `course_enroll` | Access granted in Supabase after the verified webhook (or by Anita's admin grant) | `course_id`, `course_name`, `enroll_method` (`purchase` / `admin_grant` / `payment_plan`), `transaction_id` when purchased | **Yes** | **S** | Primary goal 1c. Separates paid from granted so comps do not look like sales. |
| `book_call` | Booking confirmed in the embed (section 3) or by the booking-tool webhook | `call_type` (`discovery` / `consulting` / `speaking`), `booking_source` (`calendly` / `cal_com`), `page_location` is automatic | **Yes** | **C** (embed message) with **S** reconciliation if the tool's webhook is used (3.3) | Primary goal 1a. |
| `book_call_open` | Booking embed or button opened | `call_type`, `form_location` | No | C | How many start but do not finish booking? |
| `speaking_inquiry` | Speaking inquiry form submitted successfully | `inquiry_type` (`keynote` / `workshop` / `other`), `org_type` (`healthcare_org` / `conference` / `other`) from dropdowns only | **Yes** (secondary path, intake lists Speaking as its own path) | C on success; server action response triggers it | Is the speaking path producing leads? |
| `contact_submit` | General contact form submitted | `inquiry_type` (dropdown) | No | C | Volume of non-bookable inquiries. |
| `quiz_start` | First quiz answer given | `quiz_id` | No | C | Quiz reach. |
| `quiz_complete` | Quiz result shown | `quiz_id`, `result_stage` (the stage tag, e.g. `exploring`, `planning`, `launching`, `scaling`) | No | C | Which stages arrive, and do they sign up after? |
| `calculator_complete` | Profit calculator result shown | `calculator_id`, `result_band` (banded, e.g. `loss`, `0-50k`, `50k+`; never exact inputs) | No | C | Reach and engagement. Do not send the numbers the user typed. |
| `resource_download` | Free resource delivered (landing/thank-you page download click, or the Mailchimp delivery page) | `resource_id`, `file_type` | No | C | Resources that deliver, versus signups. |
| `share` / outbound clicks | Optional: `click` is GA4 Enhanced Measurement outbound; leave it on for social links | automatic | No | C | Dead or live social links after fixes. |
| `lesson_start` | Lesson page opened by a member (first time per lesson) | `course_id`, `module_id`, `lesson_id`, `lesson_position` | No | C | Where members are in the course. |
| `lesson_complete` | Member marks done, or video reaches 90%, saved to Supabase | `course_id`, `module_id`, `lesson_id`, `lesson_position` | No | C after the progress API confirms save (or S from that API) | Drop-off by lesson. |
| `course_complete` | Last required lesson completed (computed server-side in the progress API) | `course_id`, `days_to_complete` (integer) | **Yes** | **S** from the progress API | S2. |
| `video_progress` (optional) | 25/50/75/90% via the video host's player API | `lesson_id`, `percent` | No | C | Only add if the chosen host exposes events; skip for v1 otherwise. |
| `file_download` | Paid lesson download clicked | `lesson_id`, `file_type` | No | C | Use of lesson materials. |
| `exception` / `form_error` | Form validation or API failure on signup, checkout, booking | `area`, `error_code` (our own code, never the message text or input) | No | C | Silent conversion loss. |
| `consent_update` | Visitor changes consent | `analytics` (`granted`/`denied`) | No | C | Consent rate, so Anita knows how much traffic is unmeasured. |

Key events (final list): `generate_lead`, `purchase`, `challenge_register`, `course_enroll`, `book_call`, `speaking_inquiry`, `course_complete`. Seven. Revisit after launch; if the challenge is free, `purchase` counts only paid products and `challenge_register` remains the challenge conversion.

Do not mark `view_item`, `begin_checkout`, `quiz_complete` etc. as key events. They are funnel steps.

### 2.2 Server versus client rules

- Money and access events (`purchase`, `refund`, `course_enroll`, paid `challenge_register`, `course_complete`) fire from the server. Reasons: ad blockers and closed tabs lose browser events, the success page can be reloaded or bookmarked, and the intake says access is granted only by the verified webhook, so the analytics event should hang off the same trusted moment.
- Engagement and UI events (quiz, calculator, form views, `book_call_open`, `page_view`) fire from the browser and only with consent.
- `refund` has no browser equivalent at all; it must be server-side.

### 2.3 Attribution for server events (the client_id problem)

Measurement Protocol events only join the visitor's session if sent with the browser's GA4 `client_id` (and ideally `session_id`). Otherwise the purchase shows as direct/unassigned and the funnel breaks.

Plan:
1. At checkout creation (our server route called when the visitor clicks Buy), read the `_ga` and `_ga_<MEASUREMENT_ID>` cookies if consent is granted and the client sends `client_id` and `session_id` via `gtag('get', MEASUREMENT_ID, 'client_id' | 'session_id', cb)`.
2. Store them on the Stripe Checkout Session `metadata` (`ga_client_id`, `ga_session_id`) and, for payment links or subscriptions, on the PaymentIntent/Subscription metadata too. These are random identifiers, not PII.
3. The webhook reads them and sends the MP event with those values.
4. If consent was not granted, there is no `client_id`. Then either send nothing or send with a freshly generated random `client_id` for revenue-only reporting. Recommendation: **send the server `purchase` anyway with an unlinked random client_id and no user_id.** Business revenue is not tracking an individual. Confirm with Anita's lawyer **[legal]** whether she is comfortable, since it is analytics collection without browser consent; the safer fallback is to send nothing and rely on Stripe's own dashboard for unconsented revenue. Default to the safer fallback until she decides.

### 2.4 Deduping

- `purchase` and `refund`: `transaction_id` = Stripe PaymentIntent id (`pi_...`) for one-time payments, or the invoice id for subscriptions. GA4 de-duplicates `purchase` events with the same `transaction_id`, but only within limited cases and not reliably across MP and web, so also dedupe ourselves.
- Our own guard: a Supabase table `analytics_sent (event_key text primary key, sent_at)` with `event_key` = `purchase:<pi_id>` / `refund:<re_id>` / `course_enroll:<user>:<course>`. Webhook handler inserts first (ON CONFLICT DO NOTHING); only sends if the insert happened. Stripe retries webhooks and delivers duplicates, so this is required.
- No browser `purchase` event. If a thank-you page needs to show something, it reads from our database and fires nothing.
- `generate_lead`: client fires once per successful submit response; disable the submit button while pending. No dedupe key.
- Partial refunds: send a `refund` with `value` of the refunded amount and no `items`. Full refund: include `items`.
- Subscriptions (if any, intake Q1): the first invoice is a `purchase`; renewals send `purchase` again with the invoice id and an extra `renewal=true` parameter, or are left out of GA4 and reported from Stripe. Decide once Q1 is answered.

### 2.5 Currency and value

`value` is in major units (dollars) as a number, `currency` is `USD`. Use the Stripe amount minus nothing: GA4 revenue is gross sales. Taxes and fees are not subtracted; say so in the monthly report. Free events send no `value`. Do not invent a lead value.

---

## 3. Booking tool tracking (depends on the Calendly versus Cal.com decision)

Both embeds run in an iframe from another origin, so GA4 cannot see inside them. The parent page listens to `window.postMessage` events. Always check `event.origin` before trusting a message, and never read invitee details out of the payload.

### 3.1 Calendly

- Inline widget or popup widget (`https://assets.calendly.com/assets/external/widget.js`) posts messages whose `data.event` starts with `calendly.`.
- Messages (from Calendly's embed documentation; verify against the current docs at build time because I have not re-checked them today): `calendly.profile_page_viewed`, `calendly.event_type_viewed`, `calendly.date_and_time_selected`, `calendly.event_scheduled`.
- Origin check: `event.origin === 'https://calendly.com'`.
- Map: `calendly.event_type_viewed` -> `book_call_open`; `calendly.event_scheduled` -> `book_call` with `booking_source=calendly`.
- The `event_scheduled` payload includes the event and invitee URIs. Do not send them to GA4 (the invitee URI can identify a person in Calendly's API). Send only our own parameters.
- Server reconciliation: Calendly webhooks (`invitee.created`) require a paid plan (as I understand it; [NEEDED: verify plan requirement]) and could confirm bookings that the browser event missed. v1 can skip this.
- UTM passthrough: Calendly supports passing `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` as query params on the embed URL and stores them on the booking. Pass our captured UTMs so Calendly's own reports show source.

### 3.2 Cal.com

- Embed (`@calcom/embed-react` or the snippet) exposes a typed event API: `Cal("on", { action: "bookingSuccessful", callback })` (also `linkReady`, `bookingSuccessfulV2`, `rescheduleBookingSuccessful`, and others depending on version). It does not need raw postMessage handling.
- Map: `linkReady` -> `book_call_open`; `bookingSuccessful` -> `book_call` with `booking_source=cal_com`. Callback data includes booking details; again, send none of it.
- Cal.com can also send webhooks (`BOOKING_CREATED`) on its free tier [NEEDED: confirm], which makes server reconciliation cheaper than Calendly.
- Cal.com supports prefill and hidden fields for UTMs, so source can be stored with the booking.
- Self-hosting or the embed running from `app.cal.com` (or `cal.com`): confirm origin at build time.

### 3.3 Implementation shape (both)

One wrapper component `<BookingEmbed provider callType />` owning the listener, so the rest of the site never knows which tool is in use. It calls `track('book_call', { call_type, booking_source })`. Switching tools is a change in one file.

Fallbacks:
- If the booking tool redirects to a hosted confirmation page instead of staying embedded (a Calendly/Cal.com setting), set the redirect to our own `/book/confirmed?type=discovery` page and fire `book_call` there as a backstop, guarded so reload does not double-fire (sessionStorage flag). No personal data in that URL; do not enable "pass invitee details to the redirect URL".
- Booking intake questions (the intake wants them) stay in the booking tool, not in GA4.
- `book_call` is a self-reported browser event: ad blockers and consent denial lose some bookings. Compare monthly against the booking tool's own count and report the gap.

Dependent on the decision (also in the final summary):
| Item | Calendly | Cal.com |
|------|----------|---------|
| Capture method | postMessage with origin check | `Cal("on")` API |
| Server webhook | paid plan likely | likely free |
| Redirect fallback | supported | supported |
| UTM storage | query params | hidden fields / prefill |

Until the decision is made, build `BookingEmbed` against an interface (`onOpen`, `onBooked`) with both adapters stubbed.

---

## 4. Signup attribution: placement and interest

Forms: inline (in content), footer, one popup (exit-intent or timed), resource landing page, quiz result, calculator result, challenge page. All post to one internal route `/api/subscribe`, which calls Mailchimp.

`form_location` values (fixed list, typed in code):

`inline_blog`, `inline_page`, `footer`, `popup_exit`, `popup_timed`, `resource_landing`, `quiz_result`, `calculator_result`, `challenge_page`, `about_page`.

Parameters on `generate_lead`:
- `form_location`: from the list above.
- `lead_source`: the resource slug (`startup-checklist`, `medspa-profit-calculator`, `ready-quiz`) or `newsletter`.
- `interest`: the tag key that goes to Mailchimp (see below).
- `page_path_group`: optional, e.g. `blog`, `resources`, `home` (useful because `page_location` includes the full URL).

The same three values are sent to Mailchimp as tags/merge fields, so GA4 and Mailchimp agree. Proposed tag keys (reconcile with the Mailchimp tag map when intake Q6 is answered):

- Interest: `int_medspa`, `int_private_practice`, `int_wellness`, `int_leadership`, `int_speaking`
- Stage (from the quiz): `stage_exploring`, `stage_planning`, `stage_launching`, `stage_scaling`
- Source: `src_checklist`, `src_calculator`, `src_quiz`, `src_newsletter`, `src_challenge`
- Customer: `cust_challenge`, `cust_course_<slug>` (set from the Stripe webhook, same handler as `purchase`)

Rules:
- Popup frequency: once shown and dismissed, do not show again for 30 days (first-party localStorage key). Popup cannot fire before the consent banner is resolved.
- Popup view and dismissal are events `popup_view` and `popup_dismiss` (parameter `popup_id`) so the popup can be evaluated, not just its signups.
- The double opt-in means GA4's `generate_lead` counts submits, not confirmed subscribers. Mailchimp is the source for confirmed subscribers. Report both, labelled.
- Email address is hashed nowhere in GA4; it is not sent at all.

---

## 5. Member area tracking and privacy

Principles: the audience is clinicians, and course content may touch business and legal topics, not patient information. Still, keep analytics minimal.

1. **No personal data in GA4.** No email, name, phone, address, license number, employer, prayer requests, form text, or quiz answers. No identifiers in URLs: use `/courses/<slug>/lessons/<slug>`, never `/members/<email>` or `?email=`. Check Stripe success and Supabase auth redirect URLs for tokens or emails; auth callback URLs (magic links, reset links) carry tokens and must be excluded from page_view reporting (strip query string for `/auth/*` routes, see 9.2).
2. **user_id strategy.** Default: **no `user_id` in v1.** GA4 `client_id` is enough for the funnel, and cross-device value is small for a solo consultant. Optional later: set `user_id` to an HMAC-SHA256 of the Supabase user UUID with a server-held secret (not the raw UUID, not the email). That is stable, not reversible by Google, and lets Anita see "N members" without identity. Do not ever send hashed emails. If `user_id` is enabled, it should be set only after consent and only in the `(members)` layout.
3. **Lesson events carry only content ids** (`course_id`, `module_id`, `lesson_id`, `lesson_position`). Lesson titles are fine if they are course content, but ids are enough; do not send lesson titles if a title could identify a health topic. [NEEDED: Anita's course topics. If lessons cover clinical topics, keep to ids.] No video timestamps beyond 25/50/75/90 buckets.
4. **Progress source of truth is Supabase**, not GA4. The progress API saves first; the analytics event follows. GA4 member numbers are indicative only.
5. **Member pages are `noindex`** (intake). They should also be excluded from advertising features: disable Google signals and ad personalization on the property, and do not load any ad pixel in `(members)`.
6. **Access to GA4:** Anita as Administrator, developer as Editor; no one else. Data retention set to 14 months (maximum for standard properties; confirm) rather than the 2-month default. **[owner]**
7. **Admin view for Anita** (members, grant/revoke) shows data from Supabase. Do not mirror it into GA4.
8. **IP**: GA4 does not log IP addresses; MP events from Vercel do not forward visitor IPs. Do not forward the visitor's IP or user agent in MP payloads.
9. **Server events and consent**: see 2.3. MP payload contains no PII and is built from Stripe metadata fields we control.
10. **Data deletion**: if a member asks for deletion, delete from Supabase and Mailchimp; GA4 holds no identity so there is nothing to delete beyond `user_id` (if used, GA4 has a user deletion API). **[legal]**

Legal questions for Anita's attorney (flagged, not answered here): whether a US-only business needs a cookie banner at all, state privacy law thresholds (CCPA/CPRA applicability depends on revenue or data volume), whether healthcare-adjacent audiences change anything, whether to serve EU visitors, privacy policy wording (intake Q10; the current policy has no date or contact details, per `docs/research.md`).

---

## 6. Consent

### 6.1 Approach

- **Consent Mode v2**: default all four signals to `denied` for visitors in regions that require opt-in, and to `granted` for others only if the lawyer agrees **[legal]**. Signals: `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`. v1 has no ads (paid ads are out of scope), so set the three ad signals to `denied` always and keep them out of the banner.
- Default set **before** the GA tag loads (`gtag('consent','default',{...})` in an inline script ahead of the GA script), then `gtag('consent','update',...)` on choice.
- Region logic: use Vercel's request geolocation header (`x-vercel-ip-country`, `x-vercel-ip-country-region`) in `proxy` (Next 16's replacement name for middleware; verify in `node_modules/next/dist/docs/`) to pick the default.

| Region | Default for `analytics_storage` | Banner |
|--------|---------------------------------|--------|
| EU / EEA / UK / Switzerland | denied | Opt-in banner with Accept / Reject equally prominent |
| California and other US states | granted, with opt-out and a visible "Your privacy choices" footer link | Notice banner or footer link |
| Rest of US and world | granted pending lawyer view; a notice is still recommended | Small notice |

A simpler and safer alternative the owner can choose: **denied everywhere until accepted.** Costs some measured traffic in the US, gains the least legal risk and one code path. Recommendation: **start with denied-by-default everywhere.** It is the lowest-effort correct option for a solo build, and the traffic volume for this business is small enough that precision matters less than compliance. Revisit after three months of data on the consent rate (from `consent_update`).

### 6.2 Banner choice

Recommended: a small custom component (about 80 lines, no vendor) that stores the choice in a first-party cookie/localStorage, shows Accept / Reject / link to the privacy policy, exposes `openConsentSettings()` for the footer link, and calls `gtag('consent','update')`. No external script, no subscription, fast on phones. It also gates the exit-intent popup and the Mailchimp embed script if one is used.

Alternatives, if Anita wants a managed tool: a vendor CMP (e.g. Cookiebot, Termly, Osano; cost and plan [NEEDED: verify]) which gives automatic cookie scanning and policy generation. Only worth it if a lawyer asks for it or ad pixels are added later. Google Tag Manager with a CMP template is possible but adds a layer a solo maintainer does not need; skip GTM in v1.

### 6.3 What the banner covers

- GA4 (client) only. Stripe.js and the booking embed set their own cookies for payment and scheduling; they are strictly needed for the service the visitor asked for and are described in the privacy policy rather than gated **[legal: confirm]**. Calendly/Cal.com embeds should load only when the visitor opens the booking section, or at least after the page is interactive.
- Video host embeds in lessons: members are signed in and the host is needed to play the lesson; again describe it in the privacy policy. Prefer a privacy mode embed option (video host recommendation lives in another doc).
- Mailchimp signup uses our server route, so no Mailchimp tracking cookie is on the site. If Mailchimp's own embed script or tracking pixel is added, it must be gated.

### 6.4 Policy items [owner/legal]

Privacy policy must name GA4, Stripe, Mailchimp, Supabase, Vercel, the booking tool and video host, state retention, and include contact details. Terms of sale and refund policy are needed before checkout goes live (intake Q10). Mailchimp signups need a clear consent statement next to the form (what they get, how to unsubscribe).

---

## 7. UTMs, custom dimensions, audiences, funnel

### 7.1 UTM conventions

Lowercase, hyphens, no spaces, no personal data, never put an email in a UTM (Mailchimp merge tags in links must not expand an address into a URL).

| Param | Values |
|-------|--------|
| `utm_source` | `mailchimp`, `instagram`, `facebook`, `youtube`, `linkedin`, `podcast-<name>`, `speaking-<event-slug>`, `partner-<name>`, `qr-<placement>` |
| `utm_medium` | `email`, `social`, `video`, `referral`, `qr`, `print`. (`cpc` reserved for paid ads, none at launch.) |
| `utm_campaign` | `<year>-<mm>-<slug>` e.g. `2027-02-challenge`, `welcome-series` |
| `utm_content` | the asset, e.g. `email-3-cta`, `bio-link`, `slide-end` |
| `utm_term` | unused |

Rules:
- Do not tag internal links; UTMs overwrite the real source.
- Mailchimp: use its built-in Google Analytics link tagging or a shared template with the pattern above; welcome-series emails are `utm_source=mailchimp&utm_medium=email&utm_campaign=welcome-series&utm_content=email-N`.
- Keep a simple sheet of live UTM links (owner) so reports can be read later.
- Persist first-touch UTMs in a first-party cookie (after consent) so that checkout and booking embeds can pass them along (3.1, 3.2) and the Stripe session can carry `utm_source` and `utm_campaign` in metadata for server-sent `purchase`. GA4's own attribution of the MP event uses the session if `session_id` is present (2.3).

### 7.2 Custom dimensions to register (event scope) **[owner/code]**

GA4 standard properties allow 50 event-scoped custom dimensions. Register only these:

`form_location`, `lead_source`, `interest`, `call_type`, `booking_source`, `challenge_id`, `course_id`, `lesson_id`, `module_id`, `quiz_id`, `result_stage`, `resource_id`, `calculator_id`, `result_band`, `inquiry_type`, `enroll_method`, `popup_id`, `paid`, `area`, `error_code`.

Custom metrics: `lesson_position` (standard), `days_to_complete` (standard).

Registered parameters start collecting from registration, not retroactively, so register before launch. Standard GA4 reports lag by up to a day for new dimensions.

### 7.3 Audiences (for reporting segments; no ads in v1) **[owner]**

- Subscribers who have not booked: `generate_lead` and not `book_call`.
- Challenge registrants: `challenge_register`.
- Buyers: `purchase`.
- Active members: `lesson_start` in the last 30 days (only if user-level tracking is on; otherwise a browser-level segment).
- Quiz stage `launching` or `scaling` who have not booked (people closest to buying).

Audiences do not count for Google Ads without ad signals; they are for explorations. Keep Google signals off.

### 7.4 Funnel exploration

Create in GA4 Explore, a **closed funnel**, user-scoped, 30-day window:

1. `session_start` or `page_view` on resource or blog page (top of funnel)
2. `generate_lead`
3. `challenge_register`
4. `purchase` where `item_category = course`
5. `book_call`

The real journey is not linear (people book a call without buying, or buy without a call). Also build an **open funnel** variant and a second simple funnel for the checkout step only: `view_item` -> `begin_checkout` -> `purchase`.

Caveats to state in every report: step 2 to 3 transitions across email depend on Mailchimp links carrying UTMs and the `client_id` cookie surviving in the same browser; email clicks on a phone mail app followed by a desktop purchase look like new users. Use the funnel for rough proportions, not precise rates. Do not read conclusions from fewer than roughly 30 users in a step.

---

## 8. Search Console and monthly dashboard

### 8.1 Search Console **[owner, with code]**

1. Verify the **domain property** (`anitaleeconsulting.com`) by DNS TXT record at the domain registrar **[owner]**. This must happen at launch cutover, but verification can be done now on the existing domain since it does not touch the live site's content (a DNS record only; check with Anita before editing DNS, the intake says no changes to the live domain before launch).
2. Submit the new sitemap after launch; confirm member routes are absent (intake requirement).
3. After launch, use URL Inspection on key pages and the Page Indexing report for the redirect map from `docs/research.md` section 2.1.
4. Link Search Console to GA4 (GA4 Admin -> Product links -> Search Console links) so the Acquisition > Search Console reports appear. Requires Search Console owner and GA4 editor.
5. Add the developer as a restricted user; Anita stays owner. Treat any connected account as read-only for analysis.
6. If the old site already has a Search Console property, ask for history before cutover (the old URLs' queries and links decide redirect priorities). [NEEDED: intake Q8/Q11.]

### 8.2 One dashboard (Looker Studio), read monthly

One page, six scorecards or small charts, last 30 days compared to the previous 30 and to the same month last year when available. Data sources: GA4 and Search Console (both native connectors).

| # | Block | Source |
|---|-------|--------|
| 1 | Key events by name: calls booked, challenge registrations, enrollments, speaking inquiries, new leads | GA4 |
| 2 | Revenue and purchases (labeled "as recorded by site analytics; Stripe is the record") | GA4 |
| 3 | Leads by `form_location` and by `lead_source` | GA4 |
| 4 | Sessions and key events by channel (organic, email, social, direct, referral) | GA4 |
| 5 | Search clicks, impressions, top 10 queries, top 10 pages | Search Console |
| 6 | Course health: enrollments, lesson completions, course completions | GA4 (indicative; Supabase is the record) |

A simple GA4 fallback if Looker Studio is more than she wants: a saved GA4 **Library** collection with these reports, plus a monthly report written by the analytics-analyst in `docs/reports/YYYY-MM.md` using exported CSVs. Keep the dashboard to one page; resist adding more.

Looker Studio sharing: viewer access for Anita only; no public link.

---

## 9. Implementation notes (Next.js 16 App Router)

Read `node_modules/next/dist/docs/` first (AGENTS.md says APIs differ from my training). Anything below that names a Next API should be checked there before coding.

### 9.1 Loading GA

Two options:
- **`@next/third-parties/google` `<GoogleAnalytics gaId=... />`**: simplest, handles history changes as page views and loads after hydration. It also exposes `sendGAEvent`. It does not give you control over the order of `consent default` unless you add the default snippet earlier in the document. Check the package docs for how it fits with Consent Mode.
- **`gtag` via `next/script`**: full control. Inline `beforeInteractive`-style script sets `dataLayer` and the consent default (denied), then loads `gtag.js` with `afterInteractive`, with `send_page_view: false` and a manual `page_view` in a client component `usePathname` / `useSearchParams` effect (App Router client navigations do not reload the page; missed client-side page views are the usual failure here).

Recommendation: **`gtag` via `next/script` with a manual page view**, because Consent Mode default ordering and query-string scrubbing are required. Only one of the two may be present (duplicate tags double count).

Env vars: `NEXT_PUBLIC_GA4_MEASUREMENT_ID` (public), `GA4_API_SECRET` (server only; never `NEXT_PUBLIC_`). Placeholders go in `.env.local` listing, no values in chat. Only load GA when `VERCEL_ENV === 'production'`; preview and local use a separate dev stream or nothing, so preview traffic does not hit production data.

### 9.2 Page views

- Client component `AnalyticsPageView` in the root layout, wrapped in `<Suspense>` if it uses `useSearchParams`.
- Send `page_location` with query string removed except an allowlist (`utm_*`). Strip everything on `/auth/*`, `/reset-password`, `/checkout/*` success routes, and Sanity preview and Draft Mode routes.
- Do not send page views when Draft Mode (Sanity preview) is on, and exclude `/studio` if it is embedded.
- Filter internal traffic in GA4 (developer IPs and Anita's) **[owner]**, and set a data filter to Testing first, then Active.

### 9.3 Typed `track()` helper

Single module `lib/analytics/events.ts`:
- A discriminated union / map `EventMap` from event name to parameter type, e.g. `generate_lead: { form_location: FormLocation; lead_source: string; interest?: InterestTag }`. `FormLocation`, `CallType`, etc. are string-literal unions so a typo fails the type check.
- `track<E extends keyof EventMap>(name: E, params: EventMap[E])`: no-op on the server, no-op without consent, no-op outside production unless `NEXT_PUBLIC_GA_DEBUG`. Adds `debug_mode: true` when debugging so DebugView sees it.
- A runtime guard rejecting any param value that looks like an email (`@`) or is longer than 100 characters, logged in dev. Cheap insurance against PII.
- Never call `gtag` directly elsewhere; lint rule or grep check in QA (QA item 10).

### 9.4 Server helper (Measurement Protocol)

`lib/analytics/server.ts`, `import 'server-only'`:
- `sendServerEvent({ name, params, clientId, sessionId? })` posts to `https://www.google-analytics.com/mp/collect?measurement_id=...&api_secret=...`, with `{ client_id, events: [{ name, params }] }`. Use `fetch` with a short timeout, never throws into the webhook (catch and log), and runs after the database work is committed. In a Vercel function, use `after()` (Next's post-response API; verify the name in the docs) or await it so the function is not frozen before the request is sent.
- Add `timestamp_micros` for delayed events within GA's allowed window.
- Debug endpoint `https://www.google-analytics.com/debug/mp/collect` validates payloads; use it in tests, not in production (it does not record).
- MP limits: 25 events per request, event and parameter name limits. MP events need `engagement_time_msec` for some reports; set `1` for server events. [NEEDED: verify at build time against current GA4 docs.]
- The webhook calls it inside the same idempotent block as access granting (2.4).

### 9.5 Event wiring map

| Event | File area (suggested) |
|-------|----------------------|
| `page_view`, consent default/update | root layout, `AnalyticsPageView`, `ConsentBanner` |
| `generate_lead` and Mailchimp tags | signup form component calling `/api/subscribe` |
| `book_call*` | `BookingEmbed` |
| `purchase`, `refund`, `challenge_register`, `course_enroll` | `/api/stripe/webhook` |
| `begin_checkout`, stores `ga_client_id` in Stripe metadata | checkout route handler |
| `lesson_*`, `course_complete` | progress API + lesson player component |
| `quiz_*`, `calculator_complete` | quiz and calculator components |
| `speaking_inquiry`, `contact_submit` | forms |

### 9.6 Duplicates and misses to guard against

- One GA tag only (no GA via a plugin plus GTM plus code).
- Strict Mode in dev runs effects twice: guard one-shot events with a ref; verify counts in production build, not `next dev`.
- Client navigation page views (9.2).
- Webhook retries (2.4).
- Sanity Presentation/Draft Mode and Vercel previews excluded (9.1, 9.2).

---

## 10. Setup steps

| # | Step | Who |
|---|------|-----|
| 1 | Create the GA4 property and a Web data stream under Anita's Google account; developer invited as Editor | owner |
| 2 | Create a second property or stream for staging/test so QA does not pollute production | owner / code |
| 3 | Set data retention to 14 months, turn off Google signals, turn off ad personalization, keep Enhanced Measurement on but disable site search and file downloads if our own events cover them | owner |
| 4 | Create an MP API secret for the stream; store as `GA4_API_SECRET` in Vercel env (production) and `.env.local` placeholder | owner creates, code stores |
| 5 | Register custom dimensions (7.2) before launch | owner or developer |
| 6 | Mark the seven key events (2.1) after they first appear | owner |
| 7 | Add internal-traffic filter (developer and Anita IPs) | owner |
| 8 | Verify Search Console domain property, link to GA4 (8.1) | owner |
| 9 | Build consent banner, `track()`, page view component, `BookingEmbed`, MP helper, webhook dedupe table | code |
| 10 | Configure Stripe webhook endpoint events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`, and subscription events if intake Q1 includes subscriptions | code / owner |
| 11 | Set Mailchimp link tagging and UTM pattern (7.1); create tags (section 4) | owner / code |
| 12 | Build the Looker Studio dashboard (8.2) | analytics-analyst or owner |
| 13 | Ad pixels (Meta, Google Ads): **not in v1**. Paid ads are out of scope in the intake. If added later, they need new consent signals and a plan update. | n/a |

---

## 11. QA plan (phase 5)

Use a test GA4 property or stream (step 2) and the DebugView. Record each result in `docs/analytics-check.md` (verify mode), separating what was read in code from what was seen in a browser or in GA4.

Pre-conditions: Stripe test mode, Calendly/Cal.com test event type, Mailchimp test audience, test accounts only.

| # | Test | Pass condition |
|---|------|----------------|
| 1 | **Consent default.** Fresh browser, EU geo simulated (or default-denied). Load home. | No `_ga` cookie, no GA collect request with `gcs=G100`-style denied state (cookieless pings allowed in Consent Mode); banner shown. After Accept, `_ga` set and events appear. After Reject, no cookies. |
| 2 | **Page views.** Navigate Home -> About -> Courses with client links. | One `page_view` per navigation in DebugView, none doubled, no query strings except `utm_*`. |
| 3 | **Signup, each location.** Submit inline, footer, popup, resource landing, quiz result. | One `generate_lead` each, correct `form_location`, `interest`, `lead_source`; Mailchimp test audience has matching tags; double opt-in email sent. No email in any parameter (inspect the Network payload). |
| 4 | **Quiz and calculator.** Complete each. | `quiz_complete` with `result_stage`; `calculator_complete` with a band, not the numbers typed. |
| 5 | **Booking.** Open and complete a test booking in the chosen tool. | `book_call_open` then one `book_call`, correct `booking_source`; origin check rejects a spoofed `postMessage` sent from the console; no invitee data in payload. Compare to booking tool's record. |
| 6 | **Purchase.** Stripe test mode, card `4242 4242 4242 4242`, each product type (challenge, course). | One `purchase` in DebugView via MP debug or the real endpoint with a test stream, correct `transaction_id`, `value`, `currency`, `items`; attributed to the originating session/source (check `client_id` carried through metadata); closing the tab before the success page still produces the event. |
| 7 | **Webhook retry.** Resend the same event from the Stripe CLI/dashboard. | No second `purchase` (dedupe table row exists, GA4 shows one). |
| 8 | **Refund.** Refund in the Stripe test dashboard (full and partial). | `refund` with the same `transaction_id`; access revoked per the intake; partial refund `value` correct. |
| 9 | **Enrollment and progress.** After the purchase, sign in, complete a lesson, complete all lessons of a short test course. | `course_enroll` (`enroll_method=purchase`), `lesson_complete` per lesson once, `course_complete` once with `days_to_complete`. Admin grant gives `enroll_method=admin_grant`. Progress in Supabase matches. |
| 10 | **No PII.** Search the codebase for raw `gtag(` and `dataLayer.push` outside the analytics module; inspect every request to `google-analytics.com` during tests 3 to 9. | No email, name, phone, free text, Supabase UUID or Stripe customer id appears. Auth/reset URLs sent without tokens. |
| 11 | **Preview and draft traffic.** Open a Vercel preview URL and Sanity Draft Mode. | No events reach the production property. |
| 12 | **Ad blocker.** Repeat purchase test with uBlock Origin on. | Browser events missing as expected; server `purchase` and `refund` still arrive. |
| 13 | **Speaking and contact forms.** Submit each. | One `speaking_inquiry` / `contact_submit`, dropdown params only. |
| 14 | **Next day.** After 24 to 48 hours in the test property. | Events visible in standard reports; custom dimensions populated; key events marked. |
| 15 | **Search Console.** After launch cutover. | Property verified, sitemap read, member routes not indexed, GA4 link shows data (data appears after a delay). |

Launch week check: compare GA4 `purchase` count and sum against Stripe's own export for the same dates; compare `book_call` against the booking tool; compare `generate_lead` against Mailchimp new contacts. Differences are expected (consent, ad blockers, double opt-in) and should be reported, not hidden.

---

## 12. Reporting rules (for report mode later)

- Every number states its date range and source (GA4, Search Console, Stripe, Mailchimp, booking tool), and changes are calculated by code, not by hand.
- GA4 sessions and Search Console clicks will not match. Do not reconcile them.
- At launch volume, many monthly figures will be small. Do not draw conclusions from small samples, and label correlations as likely, not proven.
- Connected accounts are read-only for the analytics-analyst.

## 13. Open items

| # | Item | Needed from |
|---|------|-------------|
| A1 | Challenge free or paid, one-time versus subscription courses (intake Q1) | Anita |
| A2 | Calendly or Cal.com decision, and current plan if she already has one (intake Q7) | Anita / developer |
| A3 | Existing Mailchimp audience and tags (intake Q6) | Anita |
| A4 | Privacy policy, terms and refund policy; lawyer opinion on consent defaults and server-side events without consent (intake Q10) | Anita |
| A5 | GA4 and Search Console ownership under Anita's account (intake Q8) | Anita |
| A6 | Video host chosen, and whether it exposes player events (for `video_progress`) | developer |
| A7 | Whether the old site has existing GA/Search Console data to preserve | Anita |
| A8 | Verify current Calendly and Cal.com embed event names, Measurement Protocol limits, `@next/third-parties` consent support, and Next 16 `proxy`/`after` APIs at build time | developer |
