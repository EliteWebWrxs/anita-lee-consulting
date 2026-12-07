# Integrations plan: Anita Lee Consulting

- **Owner of this doc:** integrations-engineer
- **Prices and plan limits checked:** 2026-12-06, on vendor sites unless marked *(third-party)*. Vendors change prices often, so check again before go-live.
- **Status:** Foundation step 5 built in **test mode** (see **Implemented**, near the end). Nothing has called a live service: every provider is mocked in tests, and every route fails closed (503 / "not connected yet") until its keys are set. Sections 1 to 10 are the original plan; where the build differs, **Implemented** wins.
- **Related docs:** `docs/intake.md` (brief), `docs/backend.md` (Supabase schema and webhook RPCs, owned by supabase-architect), `docs/analytics-plan.md`.

Brief items still open that affect this doc: Q1 (courses, prices, challenge paid or free, one-time vs plan vs subscription), Q6 (Mailchimp audience/tags), Q7 (existing Calendly/Stripe/video accounts), Q8 (account ownership), Q10 (privacy, terms, refund policy).

---

## 0. Summary of recommendations

| Need | Recommendation | Why, in one line |
|---|---|---|
| Booking | **Cal.com, Individuals (free) plan** | Intake questions, email reminders, signed webhooks and a React embed with a booking-success event, all at $0. Calendly needs a paid plan for reminders, GA4 and Mailchimp. |
| Video for paid lessons | **Mux** (pay as you go) | Official Sanity plugin, so Anita uploads inside Studio. Signed JWT playback plus domain restriction. Free auto-captions. About $1/month at launch, which the $20 monthly credit covers. |
| Payments | **Stripe Checkout (hosted)** + Customer Portal | Card data never touches our server. Access is granted only by the verified webhook. |
| Email marketing | **Mailchimp Standard** | A 5-email welcome series needs more than the 4 flow steps Essentials allows. |
| Member and transactional email | **Supabase Auth, sending through Resend SMTP**, plus the Resend API for our own messages | The built-in Supabase mailer only sends 2 emails/hour and only to team members. Resend free covers launch. |
| Form spam | **Cloudflare Turnstile + honeypot** | Free, unlimited, and does not need Cloudflare DNS. |

**Estimated monthly cost at launch: about $97 to $122**, plus Stripe fees (2.9% + 30¢ per US card). See section 8.

---

## 1. Booking: Calendly vs Cal.com

### What it does for the business
This drives goal #1, discovery calls. A visitor books a call from Contact / Book a Call (and from CTAs on Consulting) without leaving the site. Anita gets intake answers before the call, the booker gets reminders, and we record the booking in GA4 and Mailchimp.

**Is a simple embed enough?** Mostly, yes. The embed handles scheduling, calendar sync, intake questions and reminders. We add only two small pieces: a client listener that sends the GA4 event, and one webhook that tags the booker in Mailchimp.

### Comparison (checked 2026-12-06)

| | Calendly | Cal.com |
|---|---|---|
| Price for this use | Free plan lacks reminders, GA4, Mailchimp and branding removal. **Standard: $10/seat/mo** as displayed (yearly saves 17%). Teams $16. ([pricing](https://calendly.com/pricing)) | **Individuals: free.** Teams $12/user/mo yearly, $16 monthly. Organizations $28/$37. ([pricing](https://cal.com/pricing)) |
| Intake (booking) questions | Yes (custom questions on event type) | Yes, on all plans |
| Reminders / workflows | Standard and up | All plans. SMS steps may use paid credits, so check before enabling SMS. |
| Embed on Next.js | Inline script embed. `react-calendly` 4.4.0, last published 2025-05. | Official `@calcom/embed-react` 1.5.3 (2026-08) |
| Client success event for GA4 | `calendly.event_scheduled` via `postMessage`. Not sent from plain iframes. Community reports say the payload is sparse. | `bookingSuccessfulV2` via `Cal("on", …)`, which includes uid, title and start time. ([embed events](https://cal.com/help/embedding/embed-events)) |
| Webhooks | Sources conflict. The help center says Standard+, the developer FAQ says all plans. | All plans. Signed with HMAC-SHA256 in `X-Cal-Signature-256`. Triggers include `BOOKING_CREATED`, `BOOKING_RESCHEDULED`, `BOOKING_CANCELLED`. ([docs](https://cal.com/help/webhooks)) |
| Native GA4 / Mailchimp | Standard+ (Google Analytics, Mailchimp) | We use our own webhook and embed event instead, which gives better control over consent. |
| Routing forms | Teams+ ($16) | Teams+ |
| Remove vendor branding | Standard+ | Teams+ |
| HIPAA | No public BAA. Third-party sources say a BAA may exist on Enterprise only. Treat it as **no PHI**. | BAA included on Enterprise or Organizations with 15+ users. Teams can add it for **$300/mo**. ([hipaa](https://cal.com/hipaa)) |

**Routing:** She has one discovery call type, and speaking inquiries go through their own form (section 6), so routing forms aren't needed at launch. If she later wants different call types by audience, separate event types linked from different pages are enough on the free plan.

### Recommendation: Cal.com (Individuals, free)
It covers every launch requirement at $0, and it has a documented signed webhook and a typed React embed event. Accepted trade-offs: a small "Cal.com" mark stays in the embed until Teams ($12/mo), and the dashboard is less familiar than Calendly's. **If Anita already pays for Calendly (Q7), keep Calendly Standard.** The site code wraps booking behind one `components/booking/BookingEmbed` and one `lib/integrations/booking.ts`, so switching later is small.

### HIPAA posture
Anita's audience is clinicians, but she is not providing care, so this site should never collect PHI. Intake questions must stay about the **business**:
- Role / credential (RN, NP, PA, MD/DO, therapist, other)
- Business type (practice, medspa, wellness, aesthetics, other) and stage (idea, planning, open < 1 yr, scaling)
- State/country, timeline, "What do you want help with?" (free text)
- Add this help text above the free-text field: *"Please don't include patient information or your own health information."*
- Optional checkbox: "Send me Anita's emails" (marketing consent, see section 4)

No vendor BAA is needed if this rule holds. Free-text fields can still receive PHI by accident, so intake answers are **never** copied to Mailchimp or GA4. They stay in Cal.com and Anita's inbox.

### Data flow
| What | Direction | Trigger | Source of truth |
|---|---|---|---|
| Availability, booking, intake answers | Visitor → Cal.com | Booking in embed | Cal.com |
| `book_call` GA4 event | Browser → GA4 | `bookingSuccessfulV2` in embed | GA4 |
| Mailchimp tag `booked:discovery-call` | Cal.com → `/api/webhooks/calcom` → Mailchimp | `BOOKING_CREATED` webhook | Mailchimp (tags) |

Webhook rules: verify `X-Cal-Signature-256` against the **raw body** (`await request.text()`, then HMAC-SHA256 with `CALCOM_WEBHOOK_SECRET`, compared in constant time). Dedupe on booking `uid` + `triggerEvent`. Read only name and email from `responses`, plus the consent checkbox. Tag only if the contact already exists in Mailchimp or ticked the consent box. Otherwise do nothing, because we never subscribe someone without consent. Respond 200 quickly and run the Mailchimp call in `after()` (from `next/server`).

### Auth and permissions
- Webhook signing secret only. The Cal.com API key isn't needed.

### When it fails
- Embed doesn't load: show a plain "Book on Cal.com" link to the same booking page, plus Anita's contact form.
- Webhook fails: the booking still happens and only the tag is missed. Cal.com retries, and the failure is logged with the booking uid.

### Owner setup (Cal.com)
1. Create the Cal.com account in Anita's name (Q8) and connect her Google/Outlook calendar.
2. Create the event type "Discovery Call" with a duration [NEEDED], buffer and the intake questions above. Use the slug `discovery-call`.
3. Workflows: add an email reminder 24h and 1h before.
4. Settings → Developer → Webhooks: add `https://<site>/api/webhooks/calcom`, trigger `BOOKING_CREATED`, and generate a secret. Put it in `CALCOM_WEBHOOK_SECRET`. For local testing, use a tunnel URL and a separate test webhook.

---

## 2. Video hosting for paid lessons

### Assumptions for cost (no lesson content exists yet; filming is out of scope)
- **Library:** 5 hours (300 minutes) of 1080p lessons, uploaded once, plus small growth.
- **Viewing:** 200 active members watching about 2 hours/month each, so **400 h = 24,000 min delivered/month**. 2x = 48,000 min, 5x = 120,000 min.
- Average delivered bitrate is about 3 Mbps (≈1.35 GB/hour) for GB-billed hosts.

### Comparison (checked 2026-12-06)

| | **Mux** | **Bunny Stream** | **Vimeo** | **Cloudflare Stream** | **Wistia** |
|---|---|---|---|---|---|
| Pricing model | Per minute. Storage $0.003/min/mo. Delivery **100,000 min/mo free**, then $0.001/min. 1080p basic encoding free. **$20/mo usage credit** on pay as you go. ([pricing](https://www.mux.com/pricing)) | Per GB. Storage $0.01/GB (+$0.01 per 2nd region). Delivery $0.01/GB NA/EU. $1 monthly minimum. ([stream pricing](https://bunny.net/docs/stream-pricing)) | Per plan. Creator $9, **Core $24.50**, Professional $71/mo yearly. **Accounts "identified for business use" must use Studio** (price not published. Third-party reports say ~$400/mo). ([update](https://vimeo.com/blog/post/update-on-vimeo-plans)) | $5 per 1,000 min stored, $1 per 1,000 min delivered ([plans](https://www.cloudflare.com/plans/)) | Business $79/mo yearly ([pricing](https://wistia.com/pricing)) |
| **Est. monthly cost at launch** | ~$0.90 usage, **$0 after credit** | ~$6 | $24.50 (Core) or Studio if flagged as business | ~$26 | $79 |
| Est. at 5x (120k min) | ~$21 usage, about **$1 after credit** | ~$27 | same plan | ~$125 | $79+ (1 TB bandwidth cap) |
| Signed / private playback | **Signed JWT per viewer** (RSA signing key, `exp`, `sub`=playback ID). ([docs](https://www.mux.com/docs/guides/secure-video-playback)) | Token authentication on embed and CDN | No per-viewer tokens. Privacy is domain-level only (Core+). | Signed URL tokens | Password / domain settings, no per-viewer tokens |
| Domain restriction | Playback restriction by Referer, up to 100 domains | Allowed referrers | Embed domain allowlist (Core+) | `allowedOrigins` | Yes |
| Download prevention | HLS only. Don't enable static MP4 renditions. DRM is an optional add-on. | HLS + MediaCage DRM (Enterprise DRM $99/mo) | Download toggle | HLS, no MP4 unless enabled | Download toggle |
| Owner uploads | **Upload in Sanity Studio** with the official `sanity-plugin-mux-input` 6.0.0. The video is attached to the lesson directly, with no ID to paste. ([Mux + Sanity](https://www.mux.com/docs/integrations/sanity)) | Upload in the Bunny dashboard, then paste the video ID into Sanity. The only Sanity plugin is a small third-party one (~50 downloads). | Upload on vimeo.com, then paste the ID/URL | Dashboard upload, then paste the ID | Dashboard upload, then paste the ID |
| Captions | **Auto-generated, free**, added from Studio | AI captions $0.10/min per language (≈$30 one-time for 300 min) | Auto captions on all plans | AI captions available | Yes |
| Analytics | Mux Data included (views, watch time, QoE) | Basic stats | Engagement analytics | Basic | Strongest marketing analytics |

Screen recording can't be prevented by any host. What we can stop is link sharing (short-lived tokens bound to one playback ID) and casual downloading.

### Recommendation: Mux
It is the only option where Anita uploads, captions and attaches the video **inside Sanity Studio**, and it gives per-viewer signed playback. It costs about $0 at launch and about $1 at 5x because of the free delivery minutes and the $20 credit. Vimeo is ruled out by its 2026 plan change, which pushes business accounts to Studio pricing, and by the lack of per-viewer tokens. Bunny is the cheaper fallback if Mux pricing changes, but it means pasting IDs.

### Design
- **Mux environments:** `Development` (test) and `Production`. Each has its own tokens and signing key.
- **Sanity plugin** with "Enable signed URLs" ON **before the first upload**. Assets are then created with `playback_policies: ["signed"]`. The plugin stores its Mux token in a `secrets.mux` document in the dataset. Give it a token with only Mux Video read/write (plus System read/write, which signing keys need). See the Sanity note in section 10.
- **Server only:** `lib/integrations/mux.ts` signs a JWT (`aud: "v"` for video, `"t"` for thumbnail, `exp` = now + lesson duration + 2h, `playback_restriction_id`). It does this **only after** the server checks the member's entitlement for that lesson. The page receives the playback ID plus token. A playback ID from Sanity is useless without a token.
- **Playback restriction:** allow only the production domain and Vercel preview domain pattern. `allow_no_referrer: false`.
- **No static MP4 renditions.** Downloads (PDF worksheets) are handled separately (section 10).
- **Progress:** Mux Player `timeupdate`/`ended` are throttled to a server action (every ~15s, plus on pause and end). Supabase owns progress (supabase-architect).
- Mux webhooks aren't needed at launch because the plugin polls asset status.

### Env vars
`MUX_TOKEN_ID`, `MUX_TOKEN_SECRET` (server, read-only token is enough for the app), `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY` (base64), `MUX_PLAYBACK_RESTRICTION_ID`.

### When it fails
- Token signing or Mux outage: the lesson page still shows text and downloads, with "Video is temporarily unavailable. Your progress is saved." The failure is logged with the lesson ID and Mux error code.
- Expired token on a long session: the player requests a fresh token through a server action and retries once.

---

## 3. Stripe

### What it does
Payments for the Clinician to CEO challenge (if paid, Q1), courses and digital products. Stripe's **hosted Checkout** is used, so card data never touches our server. Prices are set in Stripe and chosen on the server.

### Products and prices
- One Stripe **Product** per sellable thing (challenge, each course, each digital product). Each Price has a **lookup key** such as `course_<slug>_full` or `course_<slug>_plan3`. Anita can change a price in Stripe by moving the lookup key to a new Price, with no code change.
- Each Sanity course/product document stores `stripeLookupKey` (a string, not a price) and the entitlement it grants. The checkout route accepts **only a Sanity document ID** from the client. The server resolves lookup key → Price, so the client never sends an amount or price ID we trust.
- Supabase `products` mapping (request to supabase-architect): `stripe_price_id`/`lookup_key` → `grants` (list of course IDs). The webhook re-derives grants from the session's **line items**, not from client input.

### One-time vs payment plan vs subscription (decision needed, Q1)
| Model | Checkout `mode` | Access rule |
|---|---|---|
| One-time (default) | `payment` with `invoice_creation.enabled = true`, so the purchase appears in the Customer Portal | Grant on paid. Revoke on full refund or dispute. |
| Payment plan (N installments) | `subscription`. After `checkout.session.completed`, attach a subscription schedule that ends after N payments (`end_behavior: cancel`). Confirm the exact API call against the current Stripe docs when building. | Grant on first payment. **Ending after the last installment must NOT revoke.** Revoke only if canceled or unpaid before all N installments are paid. Policy for a missed installment: [NEEDED: Anita, pause access after X days past due?] |
| Subscription (membership) | `subscription` | Access while `active`/`trialing`. Grace period on `past_due` [NEEDED: days]. Revoke on `canceled`/`unpaid`. |

Stripe Billing adds **0.7%** of subscription/installment volume ([pricing](https://stripe.com/pricing)). One-time payments have no Billing fee.

### Checkout session (server action `createCheckout`)
- `line_items: [{ price: <resolved>, quantity: 1 }]`, `mode` per above, `success_url: /checkout/success?session_id={CHECKOUT_SESSION_ID}`, `cancel_url` back to the sales page.
- **Signed-in buyer:** `client_reference_id = <supabase user id>`, `customer = <existing stripe_customer_id>` or `customer_email = <auth email>`.
- **Signed-out buyer:** no `client_reference_id`. Stripe collects the email.
- `metadata: { sanity_id, lookup_key, ga_client_id, ga_session_id }`. The GA IDs are read from the `_ga` cookies so the server-side purchase event joins the visitor's session.
- `consent_collection: { promotions: "auto" }` lets Stripe show a marketing-consent checkbox where allowed. The result is read from `session.consent.promotions`. [Confirm it renders for US buyers in sandbox. If not, add a Checkout custom field.]
- `allow_promotion_codes: true` if Anita uses coupons [NEEDED].
- Idempotency: pass an `idempotencyKey` (uuid made per click, held in the form) so a double-click doesn't create two sessions.
- Enable Stripe's own **email receipts** in Dashboard settings (free), so we don't build receipts.

### Webhook `/api/stripe/webhook` (route handler)
Access is granted **only here**. The success page **never** grants access. It shows "Payment received, your access is being set up," polls entitlement status for up to ~20s, and then shows "Check your email for your access link."

> Stripe's guide suggests also calling fulfillment from the landing page. We deliberately don't, because the brief says webhook only. The success page reads status and never writes it.

**Verification and ingest (target: respond in < 2s):**
1. `const raw = await request.text()`, then `stripe.webhooks.constructEvent(raw, request.headers.get("stripe-signature"), STRIPE_WEBHOOK_SECRET)` (default 5-min tolerance). On failure return 400 and log `{reason: "bad_signature"}`, never the body.
2. Insert `event.id` into `stripe_events` (`id` primary key). If it already exists → return 200 (duplicate).
3. Do the **access change** in the same request. It's a single DB transaction (grant, revoke or pending entitlement), fast and critical. Then mark the event `processed`.
4. Queue **side effects** (Mailchimp tag, GA4 purchase, access email) into an `outbox` table and start them in `after()`. A Vercel Cron (`/api/cron/outbox`, protected by `CRON_SECRET`) retries failed outbox rows with backoff (1m, 5m, 30m, 2h, 12h, then mark `dead` and show in admin).
5. On an unexpected error before step 3 commits, return 500 so Stripe retries. Live mode retries for up to 3 days.

Use **snapshot** event payloads (classic `Event` with `data.object`) on a dedicated endpoint. Pin the API version the installed `stripe` SDK targets (23.x at time of writing).

**Ordering:** Stripe doesn't guarantee event order, and `created` must not be used for ordering ([docs](https://docs.stripe.com/webhooks)). Each handler therefore **re-fetches the current object** from Stripe (Checkout Session with `line_items`, Charge, Subscription) and reconciles to that state. **Revocation wins:** if a refund or dispute was recorded for a PaymentIntent, a later or duplicate `checkout.session.completed` does not re-grant.

**Events handled:**
| Event | Action |
|---|---|
| `checkout.session.completed` | Retrieve the session (expand `line_items`). If `payment_status` is `paid` or `no_payment_required` → grant. If `unpaid` (delayed method) → record a pending order and wait. Save `stripe_customer_id` to the profile. Outbox: Mailchimp tag, GA4 `purchase`, access email. |
| `checkout.session.async_payment_succeeded` | Same grant path. |
| `checkout.session.async_payment_failed` | Mark the order failed. Outbox: "payment didn't go through" email with a retry link. No access. |
| `charge.refunded` | Retrieve the charge. **Full refund** (`amount_refunded == amount`) → revoke entitlements tied to that PaymentIntent and tag `refunded:<slug>` (remove `buyer:<slug>`). **Partial refund** → keep access by default and flag in admin [NEEDED: Anita's refund policy]. Outbox: GA4 `refund`. |
| `charge.dispute.created` | Suspend the entitlements immediately and flag in admin. (Add `charge.dispute.closed`: if won, Anita can restore from admin. Auto-restore is off.) |
| `customer.subscription.updated` | Map status → access (active/trialing on, past_due grace, unpaid/canceled off). For payment plans, check how many installments are paid before revoking. |
| `customer.subscription.deleted` | Revoke, unless it is a payment plan with all installments paid. |
| `invoice.payment_failed` | No access change (Stripe Smart Retries and its emails handle dunning). Flag in admin. Optional email. |
| `invoice.paid` (add) | For subscriptions/plans: record the installment count and restore access if it had lapsed. |

### Buyers with no account, and buyers who pay with a different email
Identity resolution in the grant step, in order:
1. **`client_reference_id` present** (buyer was signed in) → grant to that user ID, whatever email they typed in Checkout. This covers "paid with a different email" for signed-in buyers.
2. **Else**, find a Supabase user whose **confirmed** email equals `customer_details.email` (lowercased) → grant to that user. Outbox: "Your course is ready" email with a sign-in link.
3. **Else** create a **pending entitlement** keyed by the lowercased purchase email. Outbox: an **invite** to that email. Supabase `auth.admin.generateLink({ type: "invite" })` makes the link, and we send it from Resend with our template. On first sign-in or sign-up, a server-side **claim** step attaches every pending entitlement whose email equals the user's **confirmed** auth email.
4. **Different-email case for signed-out buyers** (they own an account under email A but paid as email B): the access email to B also contains a **claim link**. It holds a random 32-byte token, stored **hashed** with a 14-day expiry and single use. Opening it while signed in as A attaches the entitlement to A after a confirmation screen ("Add *Course X* to anita@… ?"). If not signed in, they're sent to sign in or sign up, then returned to the claim.
5. Anita can also reassign or grant from the admin view (manual entitlements have `source = 'admin'`).

All grants are idempotent upserts keyed on `(user_id or email, course_id, stripe_payment_intent or subscription)`.

### Customer Portal (Account → Billing)
The server action creates `billingPortal.sessions.create({ customer: profile.stripe_customer_id, return_url })` and redirects. In the dashboard, enable invoice history and payment-method update. Allow cancel only if subscriptions exist, and turn off plan switching. Members without a `stripe_customer_id` (admin grants) see "No purchases yet." The portal has no separate fee ([pricing](https://stripe.com/pricing)).

### Fees (US, checked 2026-12-06)
2.9% + 30¢ per domestic card. +1.5% for international cards, +1% for currency conversion. Dispute $15. Billing 0.7% (subscriptions/plans only). Stripe Tax 0.5%/transaction (no-code) if enabled. Refunds don't return the original processing fee.

### When it fails
- Can't create a session (Stripe down or timeout): "Checkout is unavailable right now. Please try again in a few minutes," plus a contact link. Nothing is charged.
- Card declined: Stripe Checkout shows it on its own page.
- Webhook delayed: the success page message above. If there's still no entitlement after 10 minutes, the admin view lists "paid, not granted" orders (reconciliation query on `stripe_events` vs `entitlements`).

### Rate limits
100 req/s live, 25 req/s sandbox ([docs](https://docs.stripe.com/rate-limits)). Our volume is far below this. Retry only GETs, and POSTs that carry an idempotency key. Backoff on 429 and lock_timeout. 10s request timeout.

---

## 4. Mailchimp

### What it does
Email signups tagged by interest (goal #2), double opt-in, the 5-email welcome series, and buyer and booking tags.

### Audience
**One audience** for everything, segmented by tags. Multiple audiences are billed separately per contact and duplicate people. If she already has several audiences (Q6), merge them before launch or pick the main one.

### Tags vs groups (recommendation)
- **Tags** for everything the site applies automatically: interests from the form she used, resources, quiz stage, purchases, booking, source. Tags are internal, easy to set by API, and can start journeys.
- **One group category** ("What are you building?": Practice / MedSpa / Wellness / Aesthetics / Leadership) **only if** Anita wants subscribers to change their own interests in the preference center. Groups are contact-facing ([help](https://mailchimp.com/help/getting-started-with-groups/)). Default: tags only, and add the group later if she asks.

### Tag map (lowercase, prefix:value)
| Prefix | Values | Applied when |
|---|---|---|
| `interest:` | `practice`, `medspa`, `wellness`, `aesthetics`, `leadership` | Signup form with an interest picker, or inferred from the page's topic |
| `resource:` | `startup-checklist`, `medspa-calculator`, `readiness-quiz` | Free resource opt-in |
| `quiz-stage:` | [NEEDED: stage names from quiz logic, e.g. `exploring`, `planning`, `launching`, `scaling`] | Quiz submit (replace previous stage tag: remove old, add new) |
| `buyer` and `buyer:` | `buyer`, `buyer:challenge`, `buyer:course-<slug>`, `buyer:product-<slug>` | Stripe webhook (outbox) |
| `refunded:` | `refunded:<slug>` | Full refund |
| `challenge:` | `challenge:registered` | Free challenge signup (if the challenge is free) |
| `booked:` | `booked:discovery-call` | Cal.com webhook |
| `source:` | `source:footer`, `source:inline`, `source:popup`, `source:landing-<slug>` | Every signup |
| `speaking:` | `speaking:inquiry` | Only if the inquirer ticks marketing consent |

**Never sent to Mailchimp:** intake answers, contact-form messages, lesson progress, refund reasons, anything health-related.

### Double opt-in and "never re-subscribe" rules
- Server-only helper `lib/integrations/mailchimp.ts` uses plain `fetch` against `https://<dc>.api.mailchimp.com/3.0`. The official `@mailchimp/mailchimp_marketing` SDK was last published in 2022, so we don't use it.
- Upsert: `PUT /lists/{list_id}/members/{md5(lowercase email)}` with **`status_if_new: "pending"`** (Mailchimp sends the confirmation email) and **never** a `status` field on existing members. Merge fields: `FNAME` only.
- Before upserting, `GET` the member. If `unsubscribed` or `cleaned` → **do not change status**. Only add tags if useful, and show the visitor the same thank-you page. If Mailchimp answers "Member In Compliance State," treat it as handled, not an error.
- Tags: `POST /lists/{list_id}/members/{hash}/tags` with `{ tags: [{ name, status: "active" | "inactive" }] }`.
- **Buyers without marketing consent:** add with `status_if_new: "transactional"` plus buyer tags, so Anita can see buyers but can't email them campaigns. These contacts may count toward plan contact limits. [NEEDED: Anita, OK, or tag only buyers who are already contacts?] Buyers who ticked Stripe's consent box: `status_if_new: "pending"`.
- **Consent record:** Mailchimp stores the opt-in IP and timestamp on confirmation. We also send `ip_signup` and `timestamp_signup`, and log `{list_member_id, form, outcome}` (no email) on our side.

### Thank-you and delivery pages
- Form submit → server action (zod validation, Turnstile, honeypot) → Mailchimp upsert + tags → redirect to `/thanks/[resource]`.
- `/thanks/[resource]` (noindex) **delivers the free resource immediately** (download button or link to the calculator/quiz result) and says "Confirm your email to get the rest of the series." Free resources aren't secret, and gating them behind confirmation loses people.
- Mailchimp's audience-level "confirmation thank-you page" redirects to `/subscribed` (one URL per audience, noindex).
- The PDF checklist is a public file (Sanity asset or `/public`), because it is a free resource.

### Welcome series (Customer Journeys / flows)
- 5 emails need 5 send steps plus delays. **Essentials allows "up to 4 flow steps"**, while Standard allows up to 200 ([help](https://mailchimp.com/help/about-customer-journeys/)). **Standard is required.**
- Starting point: "Signs up to audience" (fires after confirmation for double opt-in). Branch on `resource:` / `interest:` tags if the series varies by entry. A "Tag added" starting point is listed in Mailchimp's trigger catalog, so confirm it in her account during setup.
- Copy for the 5 emails is a phase 2 deliverable (not this doc).

### Plans and cost (checked 2026-12-06)
| Plan | Price | Notes |
|---|---|---|
| Free | $0 | **250 contacts / 500 sends** (cut Jan 2026 *(third-party)*), no flows |
| Essentials | $13/mo at 500 contacts | Up to 4 flow steps, which isn't enough |
| **Standard** | **$20/mo at 500 contacts**, shown as "for 12 months" (an introductory price, so check the renewal price). About $45 at 1,500, $60 at 2,500, $100 at 5,000 *(third-party)* | 12× contacts sends/month, 200 flows |

[pricing](https://mailchimp.com/pricing/marketing/)

### Rate limits and auth
- **10 simultaneous connections per user account**, otherwise 429 ([docs](https://mailchimp.com/developer/marketing/api-concepts/rate-limits-and-timeouts)). We send one request at a time per job, retry on 429/5xx with backoff (1s, 4s, 15s), use an 8s timeout, then hand off to the outbox for later retries.
- Auth: API key (Basic auth) on the **server only**. `MAILCHIMP_API_KEY`, `MAILCHIMP_SERVER_PREFIX` (e.g. `us21`, the part after the dash in the key), `MAILCHIMP_AUDIENCE_ID`. Mailchimp keys are account-wide (no scopes), so create one key named "website" that can be revoked on its own.

### When it fails
The visitor always sees the thank-you page and gets the resource. A failed upsert is queued in the outbox and retried, and they still need to confirm later. Errors are logged as `{form, mailchimp_status, error_title}`.

---

## 5. Transactional email for members

| | Supabase built-in mailer | **Resend** | Postmark |
|---|---|---|---|
| Limits | **2 emails/hour, only to project team addresses**, "best-effort", not for production ([docs](https://supabase.com/docs/guides/auth/auth-smtp)) | Free: 3,000/mo, **100/day**. Pro $20: 50,000/mo, no daily cap ([pricing](https://resend.com/pricing)) | Free: 100/mo. Basic $15/10k ([pricing](https://postmarkapp.com/pricing)) |
| Supabase SMTP | n/a | Listed by Supabase as an SMTP provider. Has a guide. | Works over SMTP |
| Next.js fit | n/a | `resend` 6.42 SDK, React Email templates | SDK, templates in dashboard |
| API rate | n/a | 10 req/s per team | Generous |

### Recommendation: Supabase Auth over Resend SMTP, plus the Resend API
- **Auth emails** (magic link, password reset, email change, confirm) are sent by Supabase Auth through **Resend SMTP**. After you set custom SMTP, Supabase starts at **30 emails/hour**. Raise it on the Auth rate-limits page before a launch or challenge (e.g. 200/hour).
- **Our emails** go through the Resend API from `lib/integrations/email.ts`: "Your access is ready" with invite/claim link, "Payment didn't go through", contact and speaking notifications to Anita.
- **Purchase receipts** come from **Stripe** (enable in Stripe settings), not from us.
- Sending domain: a subdomain such as `mail.anitaleeconsulting.com` with SPF/DKIM (and DMARC on the root). This keeps member mail separate from Mailchimp's marketing reputation.
- Free tier is enough at launch. Move to **Pro ($20)** if a launch day might exceed 100 emails/day (e.g. a paid challenge with 100+ buyers).

Env: `RESEND_API_KEY`, `EMAIL_FROM` (e.g. `Anita Lee <hello@mail.…>`), `EMAIL_REPLY_TO`, `CONTACT_INBOX_EMAIL`. The Supabase SMTP settings are entered **in the Supabase dashboard**, not in `.env.local`.

**When it fails:** For access emails, the outbox retries, and the success page plus the "resend my access link" form (email in → magic link out, rate-limited) give the buyer a self-serve path. Contact form: the message is shown as "not sent, please email [address]" only if both the send and the retry fail.

---

## 6. Speaking inquiry and contact forms

- **Where submissions go:** a server action validates with zod, then verifies Turnstile and the honeypot, then sends an email to Anita via Resend with `reply_to` = submitter. Anita replies from her inbox.
- **Storage:** email only by default. Resend keeps 30 days of logs. The brief limits Supabase to members/purchases/progress, so we don't store inquiries there. If Anita wants an inquiry list, use a **private** Sanity dataset document type `inquiry` (needs the Sanity Growth plan, see section 10) or add a Supabase table. **Owner decision; flagged.**
- **Speaking form fields:** name, email, organization, event name, date(s), location/virtual, audience size, audience type, topic(s) (from Sanity speaking topics), budget range [NEEDED: ranges], message, optional marketing consent.
- **Contact form fields:** name, email, "I'm a…" (clinician / organization / other), message, optional consent. Help text: no patient information.
- **Spam:** Cloudflare **Turnstile** (free, unlimited, 20 widgets, no Cloudflare DNS needed, [plans](https://developers.cloudflare.com/turnstile/plans/)), verified server-side with `TURNSTILE_SECRET_KEY` (5s timeout, fail closed with a "try again" message). Plus a hidden honeypot field, a minimum fill time (3s), and per-IP rate limiting.
- **GA4:** `generate_lead` with `form: "speaking" | "contact"` fires on the client after a successful response.
- **When it fails:** "We couldn't send your message. Please email [address] directly." The typed message stays in the form.

---

## 7. GA4 hook-in points (analytics-analyst owns the full plan)

| Event | Where it fires | Hook |
|---|---|---|
| `sign_up` / `generate_lead` (newsletter, resource) | Client | After the signup server action returns ok |
| `book_call` (or `generate_lead` with `form: booking`) | Client | Cal.com `bookingSuccessfulV2` |
| `generate_lead` (contact, speaking) | Client | Form success |
| `begin_checkout` | Client | Before redirect to Stripe |
| **`purchase`** | **Server, Measurement Protocol** | Stripe webhook outbox, using `transaction_id` = PaymentIntent ID, `value`, `currency`, `items`, and `client_id`/`session_id` from session metadata |
| **`refund`** | **Server, MP** | `charge.refunded` (full or partial, with value) |
| `enroll` (course access granted) | Server, MP | Grant step (only if `ga_client_id` known; otherwise skipped) |
| `quiz_complete`, `calculator_use`, `file_download` | Client | Component events |
| `lesson_complete`, `course_complete` | Server (MP) or client | Progress server action when completion flips to true |

- MP endpoint: `https://www.google-analytics.com/mp/collect?measurement_id=…&api_secret=…`. Use `/debug/mp/collect` in tests, because the main endpoint returns 2xx even for malformed events. Events can be backdated up to 72h ([docs](https://developers.google.com/analytics/devguides/collection/protocol/ga4/sending-events)).
- **The success page never fires `purchase`**, so there are no duplicates.
- No PII in any event (no email, name, or intake answers).
- Consent mode / cookie banner is the analytics-analyst's call. If analytics consent is denied, we still send the server `purchase` without `client_id` linkage, or skip it, per their plan.
- Env: `NEXT_PUBLIC_GA4_MEASUREMENT_ID`, `GA4_API_SECRET` (server).

---

## 8. Monthly cost table (checked 2026-12-06)

Assumptions. **Launch:** ≤ 500–1,500 Mailchimp contacts, 200 members, 24k video min/mo, 2 Sanity seats (Anita + developer), < 100 transactional emails/day. **2x:** 1,000–3,000 contacts, 400 members, 48k min. **5x:** 2,500–7,500 contacts, 1,000 members, 120k min.

| Service | Plan | Free-tier limit (why not free) | Launch | 2x | 5x |
|---|---|---|---|---|---|
| Vercel | Pro | Hobby is **non-commercial only** ([fair use](https://vercel.com/docs/limits/fair-use-guidelines)) | $20 | $20 | $20–30 (usage beyond $20 credit) |
| Sanity | Growth, 2 seats | Free datasets are **public only**, so paid lesson text would be readable ([pricing](https://www.sanity.io/pricing)) | $30 | $30 | $30 |
| Supabase | Pro | Free pauses after 1 week inactive, no backups ([pricing](https://supabase.com/pricing)) | $25 | $25 | $25 |
| Mailchimp | Standard | Free: 250 contacts, no flows | $20–45 | $45–60 | $60–100+ |
| Cal.com | Individuals | Free covers it | $0 | $0 | $0 (or $12 to remove branding) |
| Mux | Pay as you go | 100k delivery min free + $20 credit | $0 | $0 | ~$1 |
| Resend | Free → Pro | 3,000/mo, 100/day | $0 | $0–20 | $20 |
| Turnstile | Free | Unlimited | $0 | $0 | $0 |
| Domain | existing registrar | renewal ~$15–25/yr | ~$2 | ~$2 | ~$2 |
| **Subtotal (fixed)** | | | **≈ $97–122** | **≈ $122–157** | **≈ $158–208** |
| Stripe | per transaction | — | 2.9% + 30¢ per card. +0.7% on plans/subscriptions. +0.5% if Stripe Tax. | same | same |

Stripe example only (not a real price): a $500 sale costs $14.80 in card fees. Real prices are [NEEDED: Q1].

Not included: Google Workspace or other email hosting she already has, Sanity seats beyond 2 ($15 each), Cal.com HIPAA add-on (not needed), Mux DRM (not needed).

---

## 9. Environment variables and test-mode setup

### `.env.local` keys to add (test values only; set them yourself, never paste them in chat)
Placeholders go in `.env.example` (scaffolding agent). The values below are **names only**.

```
# Site
NEXT_PUBLIC_SITE_URL=

# Stripe (sandbox / test mode)
STRIPE_SECRET_KEY=              # sk_test_… or a restricted rk_test_… key
STRIPE_WEBHOOK_SECRET=          # whsec_… from `stripe listen` locally
# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY not needed for hosted Checkout redirect

# Mailchimp (test audience)
MAILCHIMP_API_KEY=
MAILCHIMP_SERVER_PREFIX=        # e.g. us21
MAILCHIMP_AUDIENCE_ID=

# Cal.com
NEXT_PUBLIC_CALCOM_LINK=        # e.g. <username>/discovery-call (not secret)
CALCOM_WEBHOOK_SECRET=

# Mux (Development environment)
MUX_TOKEN_ID=
MUX_TOKEN_SECRET=
MUX_SIGNING_KEY_ID=
MUX_SIGNING_PRIVATE_KEY=        # base64 PEM
MUX_PLAYBACK_RESTRICTION_ID=

# Resend
RESEND_API_KEY=
EMAIL_FROM=
EMAIL_REPLY_TO=
CONTACT_INBOX_EMAIL=            # in testing, an address you control

# Turnstile
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=

# GA4 (test property or debug)
NEXT_PUBLIC_GA4_MEASUREMENT_ID=
GA4_API_SECRET=

# Jobs
CRON_SECRET=                    # random 32+ chars, protects /api/cron/*
```
Supabase and Sanity variables are defined by their own docs (supabase-architect / Sanity setup). The integrations need server-side `SUPABASE_SECRET_KEY` (webhook writes, `auth.admin.generateLink`) and the Sanity read token for private-dataset reads.

### Dashboard steps for you (all test mode)
1. **Stripe:** use a **sandbox**. Create test Products and Prices with lookup keys (placeholder amounts, clearly named "TEST"). Turn on customer email receipts. Configure the Customer Portal (invoices, payment method, cancel off unless subscriptions). Install the Stripe CLI, run `stripe login`, then `stripe listen --forward-to localhost:3000/api/stripe/webhook` and copy its `whsec_…` into `STRIPE_WEBHOOK_SECRET`. Create a sandbox secret key and put it in `STRIPE_SECRET_KEY`. Later, add the deployed endpoint with **only** the events in section 3.
2. **Mailchimp:** create an audience **"ALC – TEST"** (or, if the plan allows only one audience, ask before testing in the real one). Turn on double opt-in in its settings. Set the confirmation redirect URL to `http://localhost:3000/subscribed` (or the preview URL). Create an API key named "website-test". Copy the audience ID and the server prefix. Use only addresses you control (e.g. `you+test1@…`).
3. **Cal.com:** a test event type (hidden), plus a webhook to your tunnel URL with a secret.
4. **Mux:** select the **Development** environment and create an access token (Mux Video read/write + System read/write for the Sanity plugin; a separate read-only token for the app). Create a signing key and a playback restriction allowing `localhost` and your preview domain.
5. **Resend:** create an API key (sending access, restricted to the domain). Verify a sending subdomain or use Resend's test address `delivered@resend.dev` until DNS is ready. **Don't touch the live domain's DNS** without Anita's go-ahead.
6. **Supabase (test project):** Auth → SMTP settings → Resend SMTP. Auth → Rate limits → raise the email limit. Auth → URL config → add localhost/preview redirect URLs.
7. **Turnstile:** create a widget for `localhost` + preview domain, or use Cloudflare's published always-pass test site key and secret during local development.
8. **GA4:** a test property or data stream. Admin → Data streams → Measurement Protocol API secrets → create one.

### Test plan (all sandbox)
| Case | How |
|---|---|
| Purchase success, signed in | Card 4242 4242 4242 4242 → entitlement for `client_reference_id` user |
| Purchase, no account | Signed out → pending entitlement + invite email to the test inbox → sign up → claimed |
| Purchase, different email | Signed out, pay as B → claim link → claim as A |
| Declined | 4000 0000 0000 0002 → no entitlement, Checkout shows the error |
| 3DS / async | 4000 0025 0000 3155; ACH test account for `async_payment_succeeded/failed` |
| Full and partial refund | Refund in dashboard → revoke (full) / flag (partial) |
| Dispute | 4000 0000 0000 0259 → suspend |
| Duplicate webhook | `stripe events resend <id>` → single grant, 200 |
| Bad signature | POST with a wrong header → 400, nothing written |
| Out of order | Replay `charge.refunded` before `checkout.session.completed` → no grant |
| Subscription / plan end | Test clocks → last installment does not revoke. Cancel mid-plan revokes. |
| Mailchimp: new, existing, unsubscribed | New → pending. Unsubscribed → status unchanged. 429 simulated → retried. |
| Expired / bad auth | Wrong Mailchimp key → logged 401, visitor still sees thanks, outbox `dead` after retries |
| Timeout | Mock a provider delay > timeout → user-facing fallback, retry |
| Cal.com webhook | Valid → tag. Bad signature → 401. Duplicate uid → ignored. |
| Mux token | Member with access → plays. Without → no token issued. Expired token → refresh. Different domain → blocked. |

---

## 10. Scope flags and decisions for the owner

1. **Legal pages (not in scope list):** privacy policy, terms of sale and a **refund policy** are needed before taking payments or collecting emails (Stripe, Mailchimp and consent rules). The refund policy also decides the partial-refund and missed-installment rules in section 3. Q10: a lawyer or Anita should supply them, and we only lay out the pages.
2. **Sales tax on digital goods/courses:** varies by US state. Ask Anita's accountant whether to enable Stripe Tax (+0.5%). Not in scope.
3. **Sanity plan:** the Free plan has **public datasets only**, so paid lesson text in Sanity would be readable through the public API. This needs **Sanity Growth ($15/seat/mo)** to make the single production dataset private before publishing paid lessons. The one-dataset configuration itself does not upgrade the plan.
4. **Paid downloads:** Sanity file assets are served from a **public CDN URL even in a private dataset** (unguessable but shareable). Protected downloads need either Sanity Media Library private assets with signed URLs (check the plan) or a **private Supabase Storage bucket** with short-lived signed URLs. The second option widens "Supabase only for accounts/access/progress" slightly. Needs sign-off from supabase-architect and the owner.
5. **Contact/speaking inquiry storage:** email only by default. Storing inquiries needs a private Sanity dataset or a Supabase table outside its stated scope.
6. **HIPAA:** no PHI anywhere. Intake and contact help text says so. No BAA is needed if this holds. If Anita ever wants health information collected, that is a different project.
7. **Vimeo business-plan change:** if she already pays for Vimeo (Q7), her account may be moved to Studio pricing at renewal. Another reason to prefer Mux.
8. **Mailchimp intro pricing:** "$20 for 12 months" may renew higher. Check in her account.
9. **Account ownership (Q8):** every account above should be in Anita's name with you invited. Live keys get created in her accounts at go-live only.
10. **Buyer contacts in Mailchimp without consent** count toward contacts and cost. Anita decides (section 4).

### Owner go-live checklist (phase 5, not now)
- [ ] Legal pages published and linked in Checkout (Stripe: public business details, terms/refund URL) and signup forms
- [ ] Stripe account activated in Anita's name. Live Products/Prices made with the same lookup keys. Live webhook endpoint with only the listed events. Live `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` set **in Vercel Production env**. Receipts and portal configured. Statement descriptor set.
- [ ] Mailchimp: real audience ID, double opt-in on, confirmation redirect to production `/subscribed`, Standard plan, welcome journey turned on, new API key "website"
- [ ] Cal.com: production webhook URL and secret, reminders on, test booking cancelled
- [ ] Mux: Production environment tokens, signing key, restriction with production domain. Sanity plugin pointed at Production **before** real uploads.
- [ ] Resend: sending subdomain verified (SPF/DKIM/DMARC) with Anita's approval of DNS changes. Supabase SMTP switched to it. Auth email rate limit raised.
- [ ] Turnstile production widget hostnames
- [ ] GA4 production measurement ID and API secret
- [ ] `CRON_SECRET` and Vercel Cron for `/api/cron/outbox`
- [ ] One real low-value purchase by Anita (her own card), then refund it, to confirm grant, revoke, tag and GA4 end to end

---

## Implemented (foundation step 5, test mode, 2026-12-06)

Everything below is built and unit-tested with mocked providers. **No live or test provider account has been called yet**: no keys exist. Each feature turns on when its keys are in `.env.local`; until then routes return **503 "not configured"** and forms say "not connected yet".

Packages added: `stripe` 23.2.0 (API version pinned `2026-11-18.endive`), `resend` 6.42.0, `jose` 6.3.0, `@calcom/embed-react` 1.5.3, `@mux/mux-player-react` 3.14.1 (already present via Sanity; now a direct dependency). Mailchimp and Turnstile use plain `fetch`.

### Where things live

| Area | Files |
|---|---|
| Shared | `lib/integrations/env.ts` (placeholder-aware `readEnv`), `http.ts` (timeout + bounded retry for safe requests only), `log.ts` (ids/outcomes only, no PII) |
| Stripe | `lib/stripe/client.ts` (server-only client), `catalog.ts` (offer refs, price -> entitlement keys, no amounts), `prices.ts` (Sanity/env lookups), `checkout.ts`, `actions.ts` (`startCheckout` server action), `portal.ts`, `webhook.ts` (event -> RPC), `webhook-route.ts` (HTTP: raw body, signature), `settings.ts`; route `app/api/stripe/webhook/route.ts`; button `components/commerce/checkout-button.tsx`; success page `components/commerce/purchase-thanks.tsx` via `/thanks/purchase` |
| Outbox | `lib/outbox/process.ts` (lease, back-off, dead), `jobs.ts` (one handler per kind), `run.ts` (real wiring); route `app/api/cron/outbox/route.ts` |
| Email | `lib/email/client.ts` (Resend, idempotency keys), `templates.ts` (plain text, **[NEEDED: copy]**) |
| Mailchimp | `lib/mailchimp/client.ts`, `contacts.ts` (consent rules), `tags.ts` (the tag map), `signup.ts` + `actions.ts` (`subscribe`); form `components/forms/signup-form.tsx`, popup `signup-popup.tsx` |
| Forms / spam | `lib/forms/turnstile.ts`, `rate-limit.ts`, `spam.ts`, `inquiry.ts` + `inquiry-actions.ts`; `components/forms/inquiry-form.tsx`, `turnstile-widget.tsx`, `spam-fields.tsx` |
| Booking | `components/booking/booking-embed.tsx` (adapter), `calcom-embed.tsx`, `calendly-embed.tsx` (stub), `booking-events.ts` (success hook); `lib/booking/calcom-webhook.ts`; route `app/api/webhooks/calcom/route.ts` |
| Mux | `lib/mux/token.ts` (RS256 JWT via jose), `lib/members/video.ts` (`getSignedPlayback`), `components/members/lesson-video.tsx` |
| GA4 server events | `lib/analytics/ga-cookies.ts`, `measurement-protocol.ts` (used only by the outbox) |

### Stripe

- **Checkout** (`startCheckout`): the form posts only `offer` (`challenge:ga`, `challenge:vip`, `course:<slug>`, `product:<key>`) and a random attempt id. The server resolves the price: challenge from `STRIPE_PRICE_CHALLENGE_GA` / `_VIP` (amounts $97 / $197 live on the Stripe prices, never in code), courses from `stripePriceId` on the **published** course doc in production (course must be `open`), digital products from `STRIPE_DIGITAL_PRODUCTS`. It retrieves the price (must be active; recurring -> `subscription` mode) and creates a hosted session with: `client_reference_id` = Supabase user id when signed in; `customer` (existing) or `customer_email`; `customer_creation: always` (payment mode, so the Billing Portal works); `invoice_creation` (payment mode); `consent_collection.promotions: auto`; metadata `{source: alc-site, offer, course_key, entitlement_keys, ga_client_id, ga_session_id}` (also copied to the PaymentIntent / Subscription); idempotency key `checkout:<attempt>:<offer>`. GA ids are read from the `_ga` / `_ga_<id>` cookies, which exist only after analytics consent.
- **Deviation from section 3:** lookup keys and a `products` table were replaced by `stripePriceId` on the Sanity course (supabase-architect's decision, backend.md section 1) plus env price ids for non-course offers. **Check whether `invoice_creation` adds a Stripe Invoicing fee on her plan**; drop it if Anita doesn't need invoices in the portal.
- **Challenge and product access** use fixed entitlement keys in `entitlements.course_key`: `challenge-clinician-to-ceo` (GA and VIP) and `challenge-clinician-to-ceo-vip` (VIP only), `product-<key>`. They can gate replays, VIP Q&A or downloads later.
- **Webhook** `/api/stripe/webhook`: `request.text()` raw body -> `stripe.webhooks.constructEvent` (400 on missing/bad signature, nothing written) -> `stripe_event_begin` (false = duplicate -> 200 no-op) -> re-fetch the object from Stripe -> one RPC -> `stripe_event_finish`. Any error: `finish('failed', code)` and **500** so Stripe retries; 2xx only after the RPC committed. Then the outbox is kicked in `after()` (best effort; cron is the durable path).

| Event | Handling |
|---|---|
| `checkout.session.completed`, `checkout.session.async_payment_succeeded` | Retrieve session + line items; map price ids -> keys; `fulfill_checkout` (payment_status paid / unpaid / no_payment_required; subscriptions pass `access_until` = latest item `current_period_end` + grace). Unmapped price on a site checkout -> 500 (retry while fixed). A session with no site metadata and no mapped price (e.g. a Payment Link for her book) -> `ignored`. |
| `checkout.session.async_payment_failed` | `fulfill_checkout(..., 'failed')` (queues the payment-failed email) |
| `charge.refunded` | Retrieve charge; find the session by PaymentIntent; `record_refund` with **cumulative** `amount_refunded`. Full refund also queues `mailchimp_tag` `refund:<order>`. No session (subscription invoice) -> `admin_flag`, ignored. |
| `charge.dispute.created` / `.closed` | Retrieve dispute; `record_dispute` with `open` / `won` (won, warning_closed, prevented) / `lost` |
| `customer.subscription.updated` / `.deleted` | Retrieve subscription; `sync_subscription` (grace `STRIPE_SUBSCRIPTION_GRACE_DAYS`, default 7) |
| `invoice.payment_failed` | No access change (Stripe dunning); `admin_flag` |
| anything else | `ignored` |

- **Success page** `/thanks/purchase` (no session id in the URL): says "Your access is being set up / check your email". It makes **no** Stripe call, no database read or write and does no polling (tested). Deviation from section 3's "polls for ~20 s": dropped to keep the page free of any order lookup.
- **Billing portal**: "Receipts and payment methods" on `/members/account` is enabled. Server action reads the member's own `customers.stripe_customer_id` under RLS and redirects to a portal session. No customer -> "no receipts yet"; Stripe down -> "billing unavailable".
- **Not built:** payment plans (subscription schedules, `plan_installments`, `invoice.paid` installment counting). `sync_subscription` supports them; the checkout/webhook code passes `null`. Build when Anita confirms plans (Q1).

### Outbox worker and claim emails

`fulfill_checkout` / `record_refund` / `record_dispute` queue rows; the worker (`after()` from the webhook, plus `GET /api/cron/outbox` with `Authorization: Bearer $CRON_SECRET`) leases each due row with a compare-and-set on `next_run_at` (5 min lease), runs it, and marks `done`. Failure back-off: 1 m, 5 m, 30 m, 2 h, 12 h, then `dead`. A provider that isn't configured **defers** the row 1 h without using an attempt.

| Kind | What it does |
|---|---|
| `email_access` | Resolved buyer: "access ready" email with sign-in link. Pending buyer (no account, or paid with a different email while signed out): Supabase `generateLink('invite')` (falls back to `magiclink` if an unconfirmed account exists) -> `/auth/confirm?token_hash=…&type=…&next=/members`, **plus** a claim link minted at send time by `issue_claim_token` (14 days, single use) -> `/claim/<token>`. Includes items and amount paid; Stripe's own receipt is the official receipt (turn on Stripe customer emails). Skipped if the order was refunded first. Resend idempotency key `email_access/<order>`. |
| `email_payment_failed` | "Payment didn't go through" with a link back to the sales page |
| `mailchimp_tag` | Buyer tags; refund tags for `refund:<order>` (see consent rules) |
| `ga4_purchase` / `ga4_refund` | Measurement Protocol, deduped in `analytics_sent` (`purchase:<pi>`, `refund:<pi>:<cumulative>`, sends only the new refunded part). **No GA client id (no consent) = not sent**, the analytics plan's safer default. |
| `admin_flag` | Short email to `ADMIN_ALERT_EMAIL` (or `CONTACT_INBOX_EMAIL`) with the reference only, no personal data |

Templates are plain text with **[NEEDED: copy]** markers (content-writer, phase 2).

### Mailchimp

Tag map (`lib/mailchimp/tags.ts`; reconcile with her existing tags, Q6):

| Tag | When |
|---|---|
| `form_<location>` | every signup: `inline_blog`, `footer`, `popup_timed`, `resource_landing`, `quiz_result`, `calculator_result`, `challenge_page` (others defined) |
| `src_<source>` | `newsletter`, `resource`, `quiz`, `calculator`, `challenge`; `src_speaking_inquiry` / `src_contact_form` only with the consent box |
| `interest_<x>` | optional picker: practice, medspa, wellness, aesthetics, leadership |
| resource tag | the free resource's **required** `mailchimpTag` from Sanity, looked up server-side by slug (the browser can't choose it) |
| `stage_<stage>` | quiz result; the other three stage tags are set inactive |
| `customer`, `cust_challenge`, `cust_challenge_vip`, course `mailchimpTag` (else `cust_course_<slug>`), `cust_product_<key>` | Stripe webhook via outbox |
| `refunded_<…>` (buyer tag removed) | full refund |
| `booked_discovery_call` | Cal.com webhook |

Consent rules (`lib/mailchimp/contacts.ts`): new people are only ever added with `status_if_new: "pending"` (double opt-in); existing members never get a `status` field, except `transactional` -> `pending` when they opt in on a form. **unsubscribed / cleaned / archived are never changed or tagged**, and "Member In Compliance State" counts as handled. **Buyers and bookers who did not opt in are not added** (decision: skip, not `transactional`, so they don't count toward the plan's contact limit); if they are already contacts they only get tags. Buyers who ticked Stripe's consent box (`session.consent.promotions = opt_in`) are added as pending.

Placements wired (all unstyled): footer, inline at the end of blog posts, timed popup (off unless `NEXT_PUBLIC_SIGNUP_POPUP=on`), resource landing pages (-> `/thanks/<slug>`, which delivers the resource immediately), quiz result (stage tag), calculator result (optional; the numbers are never sent), challenge page. Every form has Turnstile + honeypot + timing + rate limit. If Mailchimp fails, inline forms say "try again"; resource pages still deliver and add "we couldn't add you to the list". **Deviation:** failed signups are not queued, because the outbox must not hold email addresses.

### Booking (Cal.com)

`/book` renders `BookingEmbed` (Cal.com inline embed via `@calcom/embed-react`, namespace `discovery`, plus a plain "Book on Cal.com" fallback link) above help text: "Please don't include patient information or your own health information." On `bookingSuccessfulV2` it dispatches a DOM event `alc:book_call` (`{provider, eventTypeId}`, no PII) for the analytics module (`onBookingSuccess` in `components/booking/booking-events.ts`). `NEXT_PUBLIC_BOOKING_PROVIDER=calendly` switches to the Calendly adapter, which is a **stub** (link only).

Webhook `/api/webhooks/calcom`: hex HMAC-SHA256 of the raw body vs `X-Cal-Signature-256`, constant time (401 if wrong, 503 if no secret). Only `BOOKING_CREATED` is acted on; reads name, email and the consent question (`CALCOM_CONSENT_FIELD`, default `marketing-consent`); intake answers are never read or forwarded. The Mailchimp call runs inline and returns 502 on failure so Cal.com retries (tagging is idempotent, so duplicates are harmless; no dedupe table). **Confirm the hex encoding with Cal.com's "Ping test"**: their docs name the header and algorithm but not the encoding.

Owner: add the intake questions from section 1 in Cal.com, with the no-PHI help text above the free-text field, and a checkbox question with identifier `marketing-consent`.

### Speaking and contact forms

`/speaking` and `/contact` use `InquiryForm`. Server actions validate, run the spam checks (honeypot and too-fast submissions look successful but send nothing; rate limit 5 per 10 min per IP per form, **in-memory per server instance**, so a soft limit; Turnstile fails closed), then send via Resend to `CONTACT_INBOX_EMAIL` with reply-to = the sender. Optional consent box -> Mailchimp pending + `src_*` tag (message text never sent). Nothing is stored on the site. Failure: "We couldn't send your message. Please email <address> directly", typed text kept. Speaking budget ranges are **[NEEDED]**.

### Mux

`getSignedPlayback(lessonId)` is called by the lesson page only after `resolveMemberLesson` passed `has_course_access`. It reads `video{provider, videoId, durationSeconds}` from production, requires `provider == "mux"`, and signs three RS256 JWTs with jose (`aud` v / t / s, `sub` = playback id, `kid`, optional `playback_restriction_id`, `exp` = now + length + 2 h). The page renders `LessonVideo` (Mux Player, default controls). Missing keys, no Mux video, or a signing/Sanity error -> "Video is temporarily unavailable. Your progress is saved."; text and downloads still render. Auto-saving position from the player is not wired yet (the manual form remains).

### `.env.local`: keys you must add (test values only; never paste them in chat)

All names are also in `.env.example` with comments.

```
# Stripe (sandbox)
STRIPE_SECRET_KEY=sk_test_…            # or a restricted rk_test_ key
STRIPE_WEBHOOK_SECRET=whsec_…          # printed by `stripe listen`
STRIPE_PRICE_CHALLENGE_GA=price_…      # test price, $97 one-time
STRIPE_PRICE_CHALLENGE_VIP=price_…     # test price, $197 one-time
STRIPE_DIGITAL_PRODUCTS=               # optional: key=price_…,key2=price_…
STRIPE_SUBSCRIPTION_GRACE_DAYS=7       # optional
STRIPE_ALLOW_PROMOTION_CODES=false     # optional
SUPABASE_SECRET_KEY=sb_secret_…        # webhook + outbox (already in .env.example)

# Mailchimp (test audience)
MAILCHIMP_API_KEY=…
MAILCHIMP_SERVER_PREFIX=us21           # yours
MAILCHIMP_AUDIENCE_ID=…

# Resend
RESEND_API_KEY=re_…
EMAIL_FROM=Anita Lee <onboarding@resend.dev>   # Resend's test sender until a domain is verified
CONTACT_INBOX_EMAIL=you@…              # an inbox you control
ADMIN_ALERT_EMAIL=                     # optional
EMAIL_REPLY_TO=                        # optional

# Turnstile (Cloudflare's published test keys work locally)
NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA

# Cal.com
NEXT_PUBLIC_BOOKING_PROVIDER=calcom
NEXT_PUBLIC_CALCOM_BOOKING_LINK=<username>/discovery-call
CALCOM_WEBHOOK_SECRET=…
CALCOM_CONSENT_FIELD=marketing-consent

# Mux (Development environment signing key)
MUX_SIGNING_KEY_ID=…
MUX_SIGNING_PRIVATE_KEY=…              # base64 PEM as shown by Mux
MUX_PLAYBACK_RESTRICTION_ID=           # optional

# GA4 server events (optional locally)
NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-…
GA4_API_SECRET=…

# Jobs
CRON_SECRET=<32+ random characters>    # e.g. `openssl rand -hex 32`
NEXT_PUBLIC_SIGNUP_POPUP=off
```
Sanity (`SANITY_API_READ_TOKEN`) and Supabase public keys must also be set for course checkout and webhooks to resolve prices and write access.

### Local Stripe testing

```
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
# copy the whsec_… it prints into STRIPE_WEBHOOK_SECRET, restart `npm run dev`
stripe events resend evt_…        # duplicate delivery -> second call is a no-op (200)
```
Then visit a course sales page (status `open`, `stripePriceId` set to a **test** price) or `/clinician-to-ceo`, and pay with a test card (any future expiry, any CVC, any ZIP):

| Card / account | Result |
|---|---|
| `4242 4242 4242 4242` | Success -> access granted by the webhook, access email queued |
| `4000 0000 0000 0002` | Generic decline (Checkout shows it; nothing granted) |
| `4000 0000 0000 9995` | Insufficient funds decline |
| `4000 0027 6000 3184` | Always asks for 3D Secure |
| `4000 0000 0000 0259` | Payment succeeds, then a fraudulent **dispute** -> access suspended |
| `4000 0000 0000 1976` | Dispute as an inquiry |
| US bank account, routing `110000000`, account `000123456789` / `000111111113` | ACH success / failure -> `async_payment_succeeded` / `_failed` |
| Refund in the Dashboard (full, then partial on another order) | Full revokes + refund tags; partial keeps access + admin flag |

Run the outbox by hand: `curl -H "Authorization: Bearer $CRON_SECRET" localhost:3000/api/cron/outbox`.

### Test results (2026-12-06)

`npm run typecheck`: pass (no errors). `npm run lint`: pass (0 problems). `npm test`: **20 files, 243 tests passed**. `npm run build`: compiled successfully, 23 static pages generated, new dynamic routes `/api/stripe/webhook`, `/api/webhooks/calcom`, `/api/cron/outbox`.

Integration tests added: Stripe signature wrong / tampered / missing -> 400 and nothing processed; keys missing -> 503; processing error -> 500; duplicate event -> no RPC beyond `stripe_event_begin`; `checkout.session.completed` -> `fulfill_checkout` with exact args (client_reference_id, email, keys, pi, customer); VIP -> both keys; unpaid and async-failed statuses; subscription `access_until`; unmapped price -> failed + retry; foreign session ignored; full refund -> `record_refund` (cumulative) + refund tag job; partial refund; refund without session -> admin flag; dispute open and status mapping; subscription deleted -> `sync_subscription`; `invoice.payment_failed` -> flag only. Success page renders with Stripe, Supabase and Sanity mocked to throw, and its source has no RPC / fetch / polling. Checkout params (client_reference_id, metadata, GA ids, no amounts, idempotency key, inactive price). Mailchimp tag mapping, quiz stage replacement, consent rules (pending only, never touch unsubscribed/cleaned/archived, compliance state, no-consent buyers skipped), subscriber hash, Basic auth, 404, 429 retry, 401 bad key. Cal.com hex signature valid/invalid, 401 / 503 / ignore / 502-retry, no intake text forwarded. Forms: bad Turnstile, honeypot, too fast, rate limit, not configured, Resend failure, server-side resource tag. Outbox: invite + claim link email, magic-link fallback, resolved buyer, refunded-first, defer, buyer tags with Stripe consent, GA4 send + dedupe, lease skip, back-off and dead. Mux: RS256 claims verified with the public key; missing/broken key; non-Mux id. All three integration routes return 503 with no keys and make no network call.

### Not tested yet (needs real test accounts)

- Real Stripe sandbox round trip (CLI forwarding, line items, consent checkbox rendering for US buyers, portal configuration, `invoice_creation` behaviour), async ACH, disputes, test-clock subscriptions.
- Real Supabase: `generateLink` invite vs existing-user behaviour, the RPCs against hosted Postgres (pgTAP ran on PGlite only, backend.md section 10), service-role grants on `outbox` / `analytics_sent` through PostgREST.
- Real Mailchimp audience (double opt-in email, tag creation, compliance-state message text), Resend delivery and idempotency (409 on reused key), Turnstile widget in a browser, Cal.com embed event and webhook encoding, Mux playback with a real signing key and restriction, GA4 Measurement Protocol (validate with `/debug/mp/collect`).
- No browser/E2E tests were run.

### Stubs and open items

- Calendly adapter (link only). Payment plans. Player position auto-save. Popup exit-intent variant. Email copy, popup heading, consent text, reply-time text, speaking budget ranges: **[NEEDED]**.
- Rate limit is per instance (in memory). Add a shared store if spam gets through Turnstile.
- Reserve the free-resource slug `purchase` (it is the checkout success page); a Sanity validation rule would make that explicit.
- Vercel Cron is not configured in the repo: add `{"crons":[{"path":"/api/cron/outbox","schedule":"*/5 * * * *"}]}` to `vercel.json` once on Vercel Pro (Hobby only allows daily crons).

### Go-live additions (on top of the checklist in section 10)

- [ ] Stripe live webhook endpoint `https://<domain>/api/stripe/webhook`, API version `2026-11-18.endive`, events exactly: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded`, `charge.dispute.created`, `charge.dispute.closed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`.
- [ ] Live challenge prices in `STRIPE_PRICE_CHALLENGE_GA/_VIP`; every open course's `stripePriceId` switched to its **live** price at the same moment the live key goes in.
- [ ] Stripe customer emails (receipts) on; Customer Portal: invoices + payment methods, cancel only if subscriptions exist.
- [ ] `CRON_SECRET` + Vercel Cron every 5 min; check admin for `dead` outbox rows after launch day.
- [ ] Resend domain verified; `EMAIL_FROM` on that domain; final email copy in `lib/email/templates.ts`.
- [ ] Turnstile production widget for the live hostname(s).
- [ ] Cal.com production webhook + secret; consent question identifier matches `CALCOM_CONSENT_FIELD`.
- [ ] Mux Production signing key + playback restriction for the live domain.

---

## Supabase tables requested (for supabase-architect; descriptions only)

| Table | Purpose | Key columns |
|---|---|---|
| `profiles` | add `stripe_customer_id` | unique, nullable |
| `products` | Stripe price → grants | `lookup_key`, `stripe_price_id`, `kind` (one_time/plan/subscription), `installments`, `grants` (course IDs) |
| `orders` | one per Checkout Session | `checkout_session_id` unique, `payment_intent_id`, `subscription_id`, `email`, `user_id` null, `status` (pending/paid/failed/refunded/partially_refunded/disputed), `amount`, `currency` |
| `entitlements` | access | `user_id` null, `email` (lowercase, for pending), `course_id`, `source` (stripe/admin), `order_id`, `status` (active/pending_claim/revoked/suspended), `revoked_reason`. Unique on (`user_id` or `email`, `course_id`, `order_id`) |
| `claim_tokens` | different-email claims | `token_hash` unique, `order_id`, `expires_at`, `used_at`, `used_by` |
| `stripe_events` | dedupe and audit | `id` (evt_…) PK, `type`, `object_id`, `status`, `error_code`, timestamps. **No payload with personal data.** |
| `outbox` | side-effect jobs | `id`, `kind` (mailchimp_tag/ga4_purchase/email_access/…), `ref` (order or event id), `attempts`, `next_run_at`, `status`, `last_error` |

RLS: members read only their own entitlements/orders. Writes happen only through the server with the secret key. Admin role reads all.

---

## Sources (checked 2026-12-06)
- [Calendly pricing](https://calendly.com/pricing), [Calendly webhooks help](https://calendly.com/help/webhooks-overview), [Calendly embed events](https://calendly.com/help/advanced-calendly-embed-for-developers), [Calendly BAA community thread](https://community.calendly.com/how-do-i-40/baa-hipaa-compliance-5892)
- [Cal.com pricing](https://cal.com/pricing), [Cal.com HIPAA](https://cal.com/hipaa), [Cal.com webhooks](https://cal.com/help/webhooks), [Cal.com embed events](https://cal.com/help/embedding/embed-events)
- [Mux pricing](https://www.mux.com/pricing), [Mux secure playback](https://www.mux.com/docs/guides/secure-video-playback), [Mux + Sanity](https://www.mux.com/docs/integrations/sanity)
- [Bunny Stream pricing](https://bunny.net/docs/stream-pricing), [Bunny CDN pricing](https://bunny.net/pricing/cdn/)
- [Vimeo plan update (2026-10-28, updated 2026-11-06)](https://vimeo.com/blog/post/update-on-vimeo-plans), [Vimeo plans help](https://help.vimeo.com/hc/en-us/articles/12425432033937-About-Vimeo-plans)
- [Cloudflare plans (Stream)](https://www.cloudflare.com/plans/), [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/)
- [Wistia pricing](https://wistia.com/pricing)
- [Stripe pricing](https://stripe.com/pricing), [Stripe webhooks](https://docs.stripe.com/webhooks), [Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment), [Promotional consent](https://docs.stripe.com/payments/checkout/promotional-emails-consent), [Rate limits](https://docs.stripe.com/rate-limits), [Installment plans recipe](https://docs.stripe.com/recipes/installment-plan)
- [Mailchimp pricing](https://mailchimp.com/pricing/marketing/), [Groups](https://mailchimp.com/help/getting-started-with-groups/), [Customer Journeys](https://mailchimp.com/help/about-customer-journeys/), [API rate limits](https://mailchimp.com/developer/marketing/api-concepts/rate-limits-and-timeouts), [Contacts / tags API](https://mailchimp.com/developer/marketing/concepts/audiences/contacts.md), third-party tier prices: [Benchmark (Nov 2026)](https://www.benchmarkemail.com/blog/mailchimp-pricing/), [Mailmeteor](https://mailmeteor.com/blog/mailchimp-pricing)
- [Resend pricing](https://resend.com/pricing), [Resend limits](https://resend.com/docs/api-reference/rate-limit), [Postmark pricing](https://postmarkapp.com/pricing)
- [Supabase pricing](https://supabase.com/pricing), [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [Supabase rate limits](https://supabase.com/docs/guides/auth/rate-limits)
- [Vercel pricing](https://vercel.com/pricing), [Vercel fair use](https://vercel.com/docs/limits/fair-use-guidelines), [Vercel Hobby](https://vercel.com/docs/plans/hobby)
- [Sanity pricing](https://www.sanity.io/pricing), [Sanity asset visibility](https://www.sanity.io/docs/media-library/asset-visibility)
- [GA4 Measurement Protocol](https://developers.google.com/analytics/devguides/collection/protocol/ga4/sending-events)
- Next.js 16 local docs: `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md` (webhooks, `request.text()`), `.../04-functions/after.md`

### Resource follow-up forms

Resource landing submissions notify `CONTACT_INBOX_EMAIL` through Resend and add the visitor to Mailchimp with existing double opt-in and suppression rules. Quiz and calculator results are shared only through their optional follow-up forms, with visible sharing consent. Quiz emails include stage, overall score and suggested focus; calculator emails include monthly revenue, costs and profit. Raw answers and service entries aren't emailed, and numeric results aren't sent to Mailchimp or analytics. No results are saved in the site database.

The existing `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_INBOX_EMAIL` and Mailchimp configuration are required. Both delivery paths are attempted independently after validation and spam checks. Resend uses a hash-based idempotency key for repeat submissions. Resource downloads remain available if either integration fails; the thank-you page distinguishes email notification failures from list failures. Tool forms report a notification failure instead of displaying success. Mailchimp tags can trigger follow-up automations configured in Mailchimp; this change doesn't create those automations.

### Website email identity (2026-12-07)

- Sender: `Anita Lee Consulting Website <website@elitewebwrxs.com>`.
- Default reply-to: `info@anitaleeconsulting.com`.
- Contact, speaking, resource follow-up and operational notifications: `info@anitaleeconsulting.com`.
- Inquiry notifications retain the visitor's email as reply-to so Anita can reply directly.
- These values must also be added to Vercel's environment before redeploying.

The sender uses the existing verified `elitewebwrxs.com` domain, as requested by the user. No additional DNS verification is required for this sender. The pending `anitaleeconsulting.com` domain added during setup is not used by this configuration.

Authentication emails are sent through Supabase SMTP and mailing-list emails through Mailchimp. Their sender settings are managed in those services; changing the website environment does not update those accounts automatically.
