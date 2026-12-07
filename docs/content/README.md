# Content: Anita Lee Consulting (phase 2 copy)

Written 2026-12-06. Voice comes from Anita's own WordPress pages and the Square challenge description. Nothing here invents credentials, results, client stories, statistics, course content, dates or prices. Gaps are marked `[NEEDED: …]`; legal, licensing and financial copy is marked `[REVIEW: Anita/attorney]`.

Allowed facts used: her WordPress bio text, "three decades in healthcare" (Square page), challenge GA $97 / VIP $197 incl. live Q&A, the 3 WordPress testimonials verbatim (placed on About and Speaking only), the YouTube channel and video, info@anitaleeconsulting.com. Her existing session descriptions ("Ignite and Inspire", "Breakthrough Blueprint", "Leadership Excellence") are reused from her own site text only.

## Files

| File | What it covers |
|---|---|
| `voice.md` | 3 traits, her reusable lines, words to use/avoid, before/after |
| `pages/home.md` | Homepage, direction B section plan, stage chips, speaker link |
| `pages/about.md` | About, fact block, book, the 3 testimonials |
| `pages/consulting.md` | Consulting for clinicians and organizations, optional 1-hour sessions block |
| `pages/clinician-to-ceo.md` | Challenge sales page, GA vs VIP, FAQ, disclaimer |
| `pages/courses.md` | Catalog, course card, empty state |
| `pages/course-sales-template.md` | One course sales page template with slots |
| `pages/speaking.md` | Speaking page, 3 talk slots, inquiry form |
| `pages/resources.md` | Resources hub |
| `pages/book.md` | Book a call, Cal.com event and intake questions (no PHI), `/book/confirmed` |
| `pages/contact.md` | Contact page and form |
| `pages/thanks-and-delivery.md` | `/thanks/*` per resource, newsletter, purchase, `/subscribed` |
| `pages/404.md` | 404, 410, 500 |
| `microcopy/forms-and-site.md` | Nav, signup form and errors, consent line, popup, footer, cookie banner, disclaimer page |
| `members/member-area.md` | Sign in (6-digit code), reset, claim, dashboard states, course, lesson, account, 403, errors, admin labels |
| `emails/transactional.md` | Access ready, invite + claim, receipt note, payment failed, refund, challenge welcome GA/VIP, auto-replies, Supabase auth emails |
| `emails/welcome-series.md` | 5-email Mailchimp series with stage branching |
| `resources/startup-checklist.md` | Landing page + full PDF source text |
| `resources/medspa-profit-calculator.md` | Calculator page, inputs, band explanations, break-even, disclaimer |
| `resources/readiness-quiz.md` | Quiz wording (scoring unchanged), results per stage and focus area, scoring-affecting suggestions |

## Notes for the design-spec and build agents

- Homepage H1 is her line, "You know how to care for patients. Now build the business." Direction B's "From clinician to *CEO*." works as the challenge-section eyebrow instead; if the design keeps it as the H1, use her line as the subhead.
- The quiz has **11** questions, not 8 as in the design directions. Progress UI should count to 11.
- Testimonials: never on Home, Challenge or Course pages until clinician testimonials exist.
- Square lists the challenge as an online event from 2026-12-15 01:00 UTC to 2026-12-19 03:00 UTC (Dec 14 to 18, evenings ET). That is a lead for the developer, not a confirmed date; all dates stay `[NEEDED]`.
- New email kinds not in `lib/email/templates.ts` yet: refund confirmation, challenge welcome GA/VIP, contact and speaking auto-replies.

## Counts

Marker counts in `docs/content/` (lines containing a marker, excluding this README): **186 `[NEEDED]`** and **53 `[REVIEW]`**. Many repeat the same gap across pages; the checklist below de-duplicates them into **57 decisions for Anita**, **18 review topics for Anita and her attorney**, and **11 developer confirmations**.

---

## Checklist for Anita: NEEDED

### About you
- [ ] 1. Credentials, licence, clinical roles and settings you want named (Home, About, Challenge, Course, Speaking)
- [ ] 2. Year you founded Anita Lee Consulting; any practice or medspa you've owned or run
- [ ] 3. Your story in 2 to 4 short paragraphs (About). We won't draft it for you.
- [ ] 4. One short, true example from your own experience (welcome email 2)
- [ ] 5. Your definitions of Align, Build and Create (Home, About, checklist grouping)
- [ ] 6. Past speaking events and organizers you have permission to name
- [ ] 7. One line on the Sundresses & Sneakers brunch, if you want it described
- [ ] 8. The book: keep a book page, link to Amazon, or neither
- [ ] 9. Testimonials from clinician clients (challenge, courses, consulting) with written permission, name, role, date
- [ ] 10. Do you read email replies personally? Is "I built the calculator" OK?

### Challenge
- [ ] 11. Dates, start times and time zone
- [ ] 12. Format and platform (live, recorded, both; Zoom or other) and how people join
- [ ] 13. Day 1 to 5 titles and one takeaway each
- [ ] 14. Minutes per day; replay policy and how long replays stay up
- [ ] 15. VIP live Q&A: how many, how long, when; any other GA/VIP differences (replays, workbook)
- [ ] 16. Confirm no clinical or injector technique is taught
- [ ] 17. CE credit: confirm the answer is "No"
- [ ] 18. A small "before Day 1" task for the welcome email
- [ ] 19. Can GA buyers upgrade to VIP? Are group registrations offered?
- [ ] 20. Refund terms for the challenge (also a REVIEW item)

### Courses
- [ ] 21. Which courses exist at launch: names, prices, one-time or payment plan, access period
- [ ] 22. Per course: promise (H1), audience, who it's for / not for, 3 outcomes, module names, lesson titles, format line, included items, 2 to 3 FAQs, closing line
- [ ] 23. Per course refund terms (also REVIEW)
- [ ] 24. Course testimonials with permission

### Consulting
- [ ] 25. For clinicians: format, length, what's included, price or "from" price
- [ ] 26. For organizations: format, typical length, pricing approach
- [ ] 27. Remote, in person or both; locations served
- [ ] 28. Business types you don't take on
- [ ] 29. Do you ever help find a medical director or refer to specific attorneys? (changes the boundary copy; also REVIEW)
- [ ] 30. The 1-hour sessions (Ignite and Inspire, Breakthrough Blueprint, Leadership Excellence): still offered? Price (site shows $500)? Do they live on Consulting or Speaking? New label so they aren't confused with the discovery call? Payment at booking?

### Speaking
- [x] 31. Approve the H1 "Talks for healthcare teams and the leaders who run them." — approved 2026-12-07.
- [ ] 32. Are the three session names also event talks? If not, new talk titles.
- [ ] 33. Per talk: tagline (Ignite and Inspire has none), audience, formats, 2 to 3 takeaways, length
- [ ] 34. Optional "From Clinician to CEO" talk: yes or no
- [ ] 35. Typical lengths per format, travel, fee approach
- [ ] 36. Demo video; one-sheet PDF
- [ ] 37. Budget ranges for the inquiry form, or remove the field

### Booking and contact
- [ ] 38. Discovery call length, free or paid, Zoom/Meet/phone
- [ ] 39. Confirm how your discovery calls run (the "what to expect" copy)
- [ ] 40. Reply time for contact and speaking messages
- [x] 41. Phone 656-264-3331 confirmed 2026-12-07. Display “Call Anita” as a tap-to-call link; do not display the digits.
- [ ] 42. Live Instagram, Facebook and LinkedIn URLs
- [x] 43. Website sender: Anita Lee Consulting Website <website@elitewebwrxs.com>; default reply-to and business notification inbox: info@anitaleeconsulting.com. Configured 2026-12-07; elitewebwrxs.com is already verified in Resend.
- [ ] 44. Your preferred response time for "bought with a different email" requests

### Email list
- [ ] 45. How often you'll email (consent line)
- [ ] 46. Mailing address or PO box for the email footer (CAN-SPAM)
- [ ] 47. Should footer and popup signups get the checklist automatically?
- [ ] 48. If the challenge is between cohorts: waitlist wording for email 5

### Free tools
- [x] 49. Calculator band edges (10%, 20%) and band explanations — approved by the user 2026-12-07.
- [x] 50. Calculator assumptions (hourly pay as fixed, % pay on gross, processing on all revenue, current service mix) — approved by the user 2026-12-07.
- [x] 51. Calculator example values — approved by the user 2026-12-07.
- [x] 52. Calculator follow-up now shares a summary with Anita and signs up through Mailchimp; no guide promised — approved by the user 2026-12-07.
- [ ] 53. Confirm the Align/Build/Create grouping of the checklist
- [x] 54. Stage-to-arc mapping (Exploring and Planning on Align, Launching on Build, Scaling on Create) — approved by the user 2026-12-07.
- [x] 55. Current quiz wording and scoring approved by the user 2026-12-07; alternative suggestions remain unapplied.
- [x] 56. Current quiz name "Are You Ready to Own a Practice?" — approved by the user 2026-12-07.
- [ ] 57. Checklist page count once laid out

## Checklist for Anita and her attorney: REVIEW

- [ ] R1. "Three decades in healthcare" accurate as stated, including in search results (About)
- [ ] R2. "Results that last" (your existing values copy) isn't read as a promise (About)
- [ ] R3. Consulting boundary: "not your attorney, accountant or medical director"
- [ ] R4. All "can I own a practice in my state?" FAQ answers (Consulting, Challenge, Course template)
- [ ] R5. Video title "It's Easier to Pay a Coach Than a Fine": no supporting copy implies consulting prevents fines
- [ ] R6. Challenge "This isn't for you if" lines
- [ ] R7. Disclaimers: Challenge page, Course template, Courses catalog footer, `/disclaimer` page, footer line
- [ ] R8. Refund terms and access period: Challenge, each course, refund email (incl. "5 to 10 business days" and "downloads are yours to keep")
- [ ] R9. Course outcomes that touch money, ownership structure, contracts or licensing
- [ ] R10. Signup consent line; privacy policy covers Mailchimp, GA4, Stripe, Cal.com, Supabase, Mux
- [ ] R11. Footer entity description (reused in schema and bios)
- [ ] R12. Cookie banner wording, "no selling of data", and whether Stripe/Cal.com need consent
- [ ] R13. Startup checklist: employment-contract item, all of "The rules for your state and your licence", structure and registration, money, insurance, lease, HIPAA, clinical operations, cancellation/refund policies, advertising rules, employee vs contractor, cover disclaimer, landing "what it isn't"
- [x] R14. Calculator medical director help text, band explanations, assumptions and disclaimer — approved by the user 2026-12-07.
- [x] R15. Current quiz questions, scoring, focus-area copy and disclaimer — approved by the user 2026-12-07; alternative wording remains unapplied.
- [ ] R16. Welcome email 3 in full (state rules), email 4 calculator framing
- [ ] R17. Email footer: mailing address and disclaimer line
- [ ] R18. Legal pages themselves (privacy, terms, refund policy) are out of scope for this copy and must come from Anita or her attorney (intake Q10)

## Developer confirmations

- [x] D1. Calculator does not save results in the site database; optional follow-up emails revenue, cost and profit totals to Anita. Verified 2026-12-07.
- [x] D2. Individual quiz answers are not saved or emailed; optional follow-up shares stage, score and focus with Anita, and contact details and stage with Mailchimp. Verified 2026-12-07.
- [x] D3. Calculator submission emails the summary to Anita and adds the contact to Mailchimp; no automatic visitor guide promised. Verified 2026-12-07.
- [ ] D4. Contact and speaking auto-replies: build or drop the copy
- [ ] D5. Refund confirmation email: build, or rely on Stripe's refund receipt
- [ ] D6. Challenge welcome: Resend on purchase (recommended) or Mailchimp on `cust_challenge`
- [ ] D7. OTP code expiry, reset link expiry, password minimum length
- [ ] D8. Supabase auth template variables and Cal.com workflow variables
- [ ] D9. Stage branching in Mailchimp: conditional blocks on tags or a journey split
- [ ] D10. Checklist PDF file size for the download button
- [ ] D11. Tag map: interest options map to `interest_practice|medspa|wellness|aesthetics`; "Not sure yet" sets none
