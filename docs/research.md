# Research: Anita Lee Consulting website rebuild

Research date: 2026-12-06. All "seen" dates below are this date unless noted. Pages were read-only; no forms were submitted. Anything marked [NEEDED: ...] is unverified or missing. Competitor prices are the sellers' own marketing figures and may change.

---

## 1. Executive summary (one page)

**What the live site is.** A 6-page WordPress/WooCommerce brochure site (Home, About, Consulting, Speaking, Contact, Shop) plus two duplicated legal pages. It presents Anita as a general "strategic consulting and speaking" brand ("Strategic Insight for Growth and Leadership"). The clinician-entrepreneur business in the brief (challenge, courses, medspa focus) appears in only ONE place: a single "Events" block on the homepage that sends visitors to a Square link. There is no email capture, no testimonial from a client, no blog, no courses and no booking tool. (Source: https://anitaleeconsulting.com/home, https://anitaleeconsulting.com/consulting, https://anitaleeconsulting.com/speaking)

**Biggest finding.** The site's message and the brief's business do not match. The site sells generic "leadership/strategy" to "organizations"; the intake says the primary audience is clinicians who want to own a business. The clinician offer is hidden. The rebuild's first job is positioning, not decoration.

**Findings that differ from the intake or need her confirmation:**
- The shop is not empty: 3 products are listed (journal $11.99, tumbler $24.99, book "Grieving with Grace" $19.99). The cart is empty. (https://anitaleeconsulting.com/shop). The products are faith/grief themed, unrelated to the clinician audience.
- The sitemap lists `/` and does not list `/home`, but the nav links to `/home`. Duplicate confirmed by nav; server behavior (redirect vs duplicate) [NEEDED: check HTTP response for /home]. (https://anitaleeconsulting.com/page-sitemap.xml)
- The Speaking page sells three "Discovery Call" sessions at $500 each, 1 hour. Fees for keynotes are not public. (https://anitaleeconsulting.com/speaking)
- The Consulting page shows a "testimonial" attributed to Anita Lee herself. It is not a client testimonial. [NEEDED: confirm; do not reuse as social proof].
- No credentials, employer, license, or clinical background appears anywhere public. Her bio says "speaker, entrepreneur, and author". (https://anitaleeconsulting.com/about) [NEEDED: whether Anita has a clinical or medspa-ownership background. This decides how the site can credibly speak to clinicians.]

**Market.** Clinician-to-owner education is crowded and ranges from $0 free mini-courses to $7,997 cohort programs (table in section 6). Most competitors are either (a) clinical injector trainers adding a business module, or (b) software/service companies (Moxie) that use education to sell software. Few are a female-led, leadership-and-mindset-first "clinician becomes CEO" brand. That is the open space.

**Regulatory.** Medspa ownership by non-physicians (including NPs, PAs and RNs) depends on state law and on the corporate practice of medicine (CPOM). Earnings claims and testimonials fall under FTC rules. Anita must have a healthcare attorney review all legal, licensing and financial content before publishing. This is a flag, not advice. (section 8)

**Recommended primary goal.** Book discovery calls and register people for the Clinician to CEO challenge from the homepage, via a clear offer ladder: free resource -> challenge -> course -> consulting/coaching. Speaking is a separate path with its own page.

---

## 2. Current site audit

### 2.1 Full URL inventory (for 301 redirects)

Source: sitemap index at https://anitaleeconsulting.com/sitemap.xml (same index returned by /wp-sitemap.xml), child sitemaps https://anitaleeconsulting.com/page-sitemap.xml and https://anitaleeconsulting.com/product-sitemap.xml. Child sitemaps product_cat-sitemap.xml and product_tag-sitemap.xml are also listed (contents not read). No post sitemap exists (no blog). Seen 2026-12-06.

| # | URL | Last modified (sitemap) | Content | Suggested new destination |
|---|-----|------|---------|---------|
| 1 | `/` | 2026-08-28 | Home | `/` |
| 2 | `/home` | not in sitemap; linked in nav | Home duplicate | 301 to `/` |
| 3 | `/about/` | 2026-06-18 | About | `/about` |
| 4 | `/consulting/` | 2026-07-08 | Consulting | `/consulting` |
| 5 | `/speaking/` | 2026-07-21 | Speaking | `/speaking` |
| 6 | `/contact/` | 2026-06-18 | Contact form | `/contact` (or Book a Call) |
| 7 | `/shop/` | 2026-06-11 | 3 products | `/shop` if kept; else 301 to `/` or `/resources` [NEEDED: Q2 in intake] |
| 8 | `/product/29-11-speaks-journal/` | 2026-06-10 | $11.99 product | shop product or `/shop` |
| 9 | `/product/29-11-speaks-tumbler/` | 2026-06-10 | $24.99 product | shop product or `/shop` |
| 10 | `/product/grieving-with-grace/` | 2026-06-10 | $19.99 book by Anita Lee | shop product or `/shop` |
| 11 | `/privacy/` | 2026-06-09 | Privacy policy | `/privacy` |
| 12 | `/privacy-2/` | 2026-06-09 | Duplicate privacy | 301 to `/privacy` |
| 13 | `/terms/` | 2026-06-09 | Terms | `/terms` |
| 14 | `/terms-2/` | 2026-06-09 | Duplicate terms | 301 to `/terms` |
| 15 | `/my-account/` | linked in header, not in sitemap | WooCommerce account | 301 to member sign-in |
| 16 | `/cart/` | linked, not in sitemap | WooCommerce cart | 301 to `/shop` or `/` |
| 17 | `/checkout/` | linked, not in sitemap | WooCommerce checkout | 301 to `/shop` or `/` |
| 18 | `square.link/u/hb2bCiyX` | external | Challenge registration on Square | replaced by Stripe checkout (not a redirect, external) |
| 19 | `#popmake-181` | on-page anchor | Popup Maker popup for "Book the Discovery Call" (inference from the ID format) | replaced by booking flow |

Gaps: product category and tag sitemaps were not read; WordPress also normally exposes `/feed/`, `/wp-json/`, `/author/...`, `/?s=` and image/media URLs under `/wp-content/uploads/`. [NEEDED: WordPress export or admin access for media URLs and any unpublished/old URLs (intake Q11). Run a crawl before launch.] Also [NEEDED: Google Search Console data to find which old URLs have inbound links/traffic.]

### 2.2 What each page offers

| Page | Offer / content | Problems |
|------|-----------------|----------|
| Home (`/home`) | Hero "Anita Lee Consulting / Strategic Insight for Growth and Leadership", CTAs "Explore Consulting" and "Book Speaking". Section "This Isn't Motivation. This Is Alignment." Events block: "Clinician to CEO: The MedSpa Profit Plan Challenge", 5-day challenge for healthcare professionals starting, structuring or scaling a medspa, wellness or aesthetics business; line "You know how to care for patients. Now it's time to learn how to build the business." CTA "Register Here" -> Square. Three service cards: Strategic Consulting, Speaking Engagements, Leadership Guidance. Footer tagline "Align·Build·Create". | Clinician audience is not named in the hero; challenge is the third thing on the page; no dates, price, or what happens in the 5 days (not visible in the content read) [NEEDED: dates, price, format, host]; payment goes off-site to Square; "Leadership Guidance" card links to Contact; a service image has no alt text; logo has no alt text. |
| About | "Speaker, entrepreneur, and author who helps others gain clarity, build stability, and walk confidently in their purpose." Story opens "There was a season when life didn't look aligned" but has no dates, milestones, employers or credentials. Sections: Meet Anita Lee, How ALC Creates Impact, Built on Experience and Trust, values (integrity, preparation, client-centered partnership), Instagram feed, Start the Conversation. | No credentials; the Instagram feed shows a configuration error (no posts); the story is not tied to healthcare or to the clinician audience; stock-style alt text ("Consulting discussion during a team meeting"). |
| Consulting | "Strategic consulting for organizations ready to grow with clarity." Three services: Strategic Advisory, Team Facilitation, Leadership Support. No pricing. | Aimed at "organizations", not clinicians; no process, outcomes, price, or case study; the testimonial shown is attributed to Anita Lee herself. |
| Speaking | "Empower Your Audience." Formats: keynotes, workshops, executive sessions. Three one-hour "Discovery Call" sessions at $500 each: Ignite and Inspire, Breakthrough Blueprint (body text calls it "Overcoming Obstacles"), Leadership Excellence. "Book the Discovery Call" appears six times and opens a popup. | Mixes event speaking with paid 1:1 coaching calls under one heading; no topics for event audiences, no video, no speaker fee/range, no past events or testimonials; naming mismatch; "Book Anita Lee" goes to the contact form. |
| Contact | Email, phone, YouTube channel (`youtube.com/@anitaleeconsulting`), Instagram and Facebook. "Send an Inquiry" form with First Name, Last Name, Email, Message. | No booking link; no intake questions; no way to tell consulting, speaking and challenge inquiries apart. (Email and phone are shown on the page; confirm they are the ones Anita wants public. [NEEDED]) |
| Shop | 3 products: 29-11 Speaks Journal $11.99, 29-11 Speaks Tumbler $24.99, "Grieving with Grace: You Don't Have to Be Strong Here" $19.99. | Not the clinician audience; no reviews on the book; "29-11 Speaks" is not explained anywhere I could find [NEEDED: what is 29-11 Speaks]. |
| Privacy / Terms | Generic boilerplate. Privacy has no effective date and no contact details. Terms has no refund policy and section 6 says only "please contact us". | Not adequate for paid courses, challenges or Mailchimp; duplicates exist (`-2`). Matches intake Q10. |

Sources: https://anitaleeconsulting.com/home, /about, /consulting, /speaking, /contact, /shop, /product/grieving-with-grace/, /privacy/, /terms/ (all seen 2026-12-06).

### 2.3 Known problems from the intake: confirmed or not

| Intake problem | Result |
|---|---|
| No email capture | Confirmed: the only form is the contact inquiry form; no newsletter signup seen. |
| No testimonials | Confirmed (client testimonials). The one "testimonial" is attributed to Anita herself. |
| Empty shop | Partly wrong: 3 products exist; the cart is empty. Decide whether to keep. |
| Dead social links | Confirmed: Facebook and Instagram footer links are `#`. Contact page lists social links and a YouTube link that may work [NEEDED: test each; Q9]. About page Instagram feed errors. |
| Unclear offers | Confirmed (see 2.2). |
| No blog | Confirmed: no posts sitemap. |
| Challenge signup goes to Square | Confirmed: `square.link/u/hb2bCiyX`. |
| Duplicate `/home` URL | Nav links to `/home`; sitemap lists `/`. [NEEDED: confirm the HTTP behavior]. |
| Missing alt text | Confirmed: the logo (all pages seen) and one homepage service image have none. Several others have generic alt text. |

### 2.4 Brand elements

- **Message:** "Align·Build·Create" appears in the footer tagline and on the Consulting page. "This Isn't Motivation. This Is Alignment." is the homepage section heading. About copy opens on being "aligned". The three words are not explained as a framework anywhere I read [NEEDED: does Anita have a defined meaning for Align / Build / Create? It could become the offer ladder structure; see section 9].
- **Logo:** an image logo with no alt text. Treatment (wordmark vs monogram) [NEEDED: visual check and vector file, Q3].
- **Colors and fonts:** Not determinable from the text-only fetch. [NEEDED: pull from the live CSS or a browser inspection before design directions; designer should screenshot the site.]
- **Photography:** Alt text indicates portraits of Anita and speaking shots ("Anita Lee speaking with a microphone", "Anita Lee speaking at a brunch event", audience at her events), alongside images with alt text suggesting generic business scenes ("Executive team discussing strategy", "Leadership team meeting in conference room"). [NEEDED: visual check of which are original vs stock; usage rights, Q3.] The intake says to keep her photography and avoid stock imagery, so the generic scenes may need replacing with her own photos or non-photo treatments.
- **Voice:** warm, general, faith-adjacent in the shop ("faith-informed companion"). The challenge copy ("You know how to care for patients. Now it's time to learn how to build the business.") is the strongest line on the site and is clinician-specific.

---

## 3. Who Anita is, as stated publicly

Only what sources say:

- Her own About page calls her "a speaker, entrepreneur, and author" who helps people "gain clarity, build stability, and walk confidently in their purpose". Work "rooted in real-life experience, practical application". No dates, employers, degrees, licenses or certifications are listed. (https://anitaleeconsulting.com/about)
- She is the author of "Grieving with Grace: You Don't Have to Be Strong Here" ($19.99), described as a faith-informed companion for living with loss, drawing on the loss of her mother. (https://anitaleeconsulting.com/product/grieving-with-grace/)
- Her Speaking page describes keynotes, workshops, executive sessions and three paid discovery-call sessions. (https://anitaleeconsulting.com/speaking)
- The homepage describes the Clinician to CEO challenge but does not say she is a clinician or has run a medspa. (https://anitaleeconsulting.com/home)
- A web search for her book title and "29-11 Speaks" found no independent source tying her to either. A search for official social profiles under the handle found nothing attributable to her. No press, podcast appearances, or third-party bios were found. (Search run 2026-12-06.)

[NEEDED: clinical license/background (RN, NP, PA, etc.), whether she has owned a practice or medspa, years in healthcare, degrees and certifications, past employers, speaking history (events, audiences, years), number of people helped, media/press, publications beyond the book, and what "29-11 Speaks" is.] Credentials are the single largest trust gap for the clinician audience: competitors lead with DNP/NP credentials (Elite NP, IBAN, Medspa CEO Academy; see section 5). Intake Q5 covers this. Nothing should be written for her bio until she supplies and approves it.

---

## 4. Audience

### 4.1 Customer types (my segmentation; assumption unless cited)

1. **The employed injector/RN or NP thinking about leaving** (assumption: medspa, wellness or aesthetics focus; the largest group for the challenge). Wants a safe path from a W-2 job to an owned business, and permission to charge premium prices. Empire's own curriculum describes this person: "starting while still working a hospital job", "getting hired at a med spa and negotiating pay", "mindset and confidence for charging premium prices". (https://www.empiremedicaltraining.com/aesthetic-practice-bootcamp)
2. **The NP or PA who wants a cash-pay or primary-care practice.** Needs credentialing, billing, cash-flow runway. (https://www.dermatologytimes.com/view/what-nps-should-know-before-opening-a-private-practice-in-2026)
3. **The physician or therapist exploring a nonclinical or business path.** Physician-targeted education exists (e.g., Nonclinical Physicians). (https://nonclinicalphysicians.com/start-a-medspa/)
4. **The existing owner who needs to scale or fix profit.** Matches the challenge's "scaling" wording and the profit calculator.
5. **Event organizers and healthcare organizations** (secondary): hiring for leadership talks.

[NEEDED: Anita's actual best customers to date and their licenses; the intake describes them but does not rank them.]

### 4.2 What they worry about (cited)

- **Not knowing where to start and the unknowns.** A nurse in Moxie's own case study says becoming an owner "felt very scary", "I wasn't sure what I was up against", "a lot of unknowns", and that she "had no clue where to start". (https://www.joinmoxie.com/post/from-nurse-to-med-spa-owner-launching-the-beauty-haven-medspa; note this is Moxie's marketing content.)
- **Finding a medical director**, called the biggest hurdle for an RN starting a medspa, plus insurance, legal setup and taxes (same source).
- **Liability and insurance.** Malpractice claims can be made against NPs and the practices they own; medical directors are often seen as responsible; directors' policies may exclude medspa directorship; some carriers will not insure medspas. (https://www.americanmedspa.org/news/physician-liability-in-med-spas/ ; summary by search tool, see Sources)
- **Whether they are legally allowed to own.** AmSpa: ownership "can vary significantly from state to state"; many states restrict non-physician ownership. (https://www.americanmedspa.org/news/who-can-own-a-medical-spa/)
- **Money and cash flow.** Medicare enrollment can take about 30-90 days and commercial credentialing 60-120+ days while overhead continues; solo primary care malpractice insurance may be $3,000-$8,000 per year. (https://www.dermatologytimes.com/view/what-nps-should-know-before-opening-a-private-practice-in-2026)
- **Capital and training.** Research on NP owners names access to capital and lack of business-management education as barriers. (https://www.milbank.org/?p=44439 ; https://dsc.duq.edu/etd/177)
- **Lack of oversight in the market.** 36 states have no medspa-specific regulation, and the AMA article flags laser, filler and neurotoxin risk. (https://www.ama-assn.org/practice-management/scope-practice/36-states-lack-regulatory-oversight-med-spas, published 2026-04-06). Trustworthy clinicians will care that a teacher is not minimizing this.
- **Being sold to.** Assumption: clinicians are wary of income promises given the amount of "boot camp" and "6-figure" marketing (e.g., Empire's countdown timers and "left behind" framing). [NEEDED: verify with Anita's own audience; interviews, DMs, or challenge sign-up survey.]

### 4.3 What they search for and need before buying (partly assumption)

- Searches (cited as topics in the market, not as search volumes): "start a medspa as a nurse" (https://nurse.org/education/nurse-med-spa), "nurse practitioner private practice", "who can own a medical spa", "medspa medical director", "medspa business plan", "MSO vs PC structure" (Moxie's free mini-course list: https://www.joinmoxie.com/medspa-mba-launch-course).
- Before buying they need: proof the teacher has done it (credentials/story), what's covered (syllabus), what it costs and whether there is a payment plan or refund, CE credit if any, and a clear legal disclaimer. [NEEDED: keyword volumes; the SEO strategist should pull them. I did not find search volume data and have not invented any.]
- Their words, from sources (not invented): "where to start", "medical director", "scary", "unknowns", "scope of practice", "delegation", "good faith exam", "standing orders", "profit", "overhead", "first 100 patients", "Clinician to Founder mindset shift" (Skool group: https://www.skool.com/medspa-fix-1920/classroom).
- Limitation: I could not reach Reddit (blocked by my search tool) or private Facebook groups. Real forum language is thin. [NEEDED: manual review of r/nursepractitioner, r/medspa, r/PhysicianAssistant, Facebook groups for NP owners; or interviews with 5 past challenge attendees.]

---

## 5. Competitors and peers (10)

All claims are the sellers' own unless noted. Seen 2026-12-06.

| # | Who | Offers | Funnel | Site strengths | Site weaknesses | Source |
|---|-----|--------|--------|----------------|-----------------|--------|
| 1 | **Empire Medical Training** (injector training + business academy) | Bootcamp: 10 livestream sessions, $1,499 (listed down from $4,990), $499 per course; Business Academy; paid hands-on workshops | Free playbooks/guides, "Spin the Wheel" lead form (state, title, SMS consent), preview video, then "Enroll Now" or Book a Call | Concrete curriculum; 14-day refund stated; phone/text/book-a-call options | Countdown timers, "two kinds of practitioners" fear framing, unverified "fully booked in six months" testimonials; sitewide sale timer | https://www.empiremedicaltraining.com/aesthetic-practice-bootcamp |
| 2 | **AmSpa (American Med Spa Association)** | Medical Spa Boot Camp (in person, $995 non-member / $895 member; 2026 dates were Dallas, Anaheim, Chicago, all past; 2027 dates [NEEDED]); on-demand Virtual Boot Camp $699 / $649 / $499 (6-month access, 12 sessions) | Free legal/blog content, membership, events | Authority, a huge content library, legal resources by state | Association tone, not personal; membership-gated legal tools; event terms "all sales are final" (2024 page) | https://www.americanmedspa.org/?p=20087 ; https://learn.americanmedspa.org/p/virtualbootcamp |
| 3 | **Moxie** (software + services + "Medspa MBA") | Software, marketing, medical director matching, business coaching, financing; free Medspa MBA Launch Course (5 mini-lessons over 5 days) | Free mini-courses -> "Book a Demo" / free strategy session | Warm photography, free 5-day lesson email series (same shape as Anita's challenge); clear "Launch / Grow / Manage" frame | Education exists to sell software; stats unsourced, counts of medspas launched inconsistent (500+, 250+, 300+); pink "Goddess Glow" style | https://www.joinmoxie.com/cosmetic-nurse ; https://www.joinmoxie.com/medspa-mba-launch-course |
| 4 | **The Elite Nurse Practitioner** (Teachable) | MedSpa Startup Package $1,597 (3 courses, lifetime access, 25 CE hrs claimed, templates); courses $499-$699 each; a $277 marketing course with a stated guarantee | Course catalog, testimonial widget | Clear package pricing, CE credit, business templates and documents | No payment plan, no refund stated on the package page; no testimonials on that page; "highest-margin upsell" potential-income framing; page's CE totals don't add up | https://courses.elitenp.com/p/medspa-startup-package-ed-2 |
| 5 | **IBAN, Dr. Jessica Chung, DNP, FNP-C** | Free "Healthcare Private Practice Business Masterclass" (2-3 hrs, via professional-association CE listings, some expired), discovery calls, services/courses, credentialing services | Free masterclass (via NP associations) -> discovery call -> services | Association partnerships give reach; credentials up front; clean, professional site | No public prices; "Featured on" logo strip; vague offer page | https://ibanurses.com ; https://texasgapna.enpnetwork.com/enduring-activities/429-free-healthcare-private-practice-business-masterclass |
| 6 | **National NP Entrepreneur Network (NNPEN) Business Basics Accelerator** | 12-week online self-paced program, expert-led modules (marketing, branding, credentialing, operations, practice setup), optional mentorship | Membership network -> program | Specific audience (NPs) and length; cancel within 48 hrs less 25% fee (terms found in search) | Price and module list not on page; no testimonials or bonus listed | https://nnpen.wildapricot.org/business-basics-accelerator |
| 7 | **Medspa CEO Academy** (Teachable) | 90-Day Business & Injectables Intensive: ~$7,997 with "flexible payment options" (page from Fall 2025, start date may be stale), business templates, guest masterclasses | Cohort application [NEEDED: not verified] | Premium positioning, hands-on plus business | Page dated; price confirmed only via search snippet | https://skyrose-rcs-maa.teachable.com/p/medspaceoacademy (price snippet via search, page content did not show the course price) |
| 8 | **NPOwners Club** (Skool) | $27/month community: weekly lessons on setup, insurance credentialing, Medicare, scripts, replays, community | Free live masterclasses -> membership | Low ticket, specific; weekly "next step" | Only 16 members listed; no named founder; no refunds | https://www.skool.com/npowners-club-8840/about |
| 9 | **MedSpa Fix** (Skool, Dr. Laura Purdy) | Free community, 80 members: medical oversight, delegation, good faith exams, protocols; module "Clinician to Founder Mindset Shift" | Free community | "Clinician to Founder" framing nearly matches Anita's; educational/legal disclaimer | Small; community format only | https://www.skool.com/medspa-fix-1920/about ; https://www.skool.com/medspa-fix-1920/classroom |
| 10 | **Nonclinical Physicians (John Jurica, MD)** (adjacent, physicians) | Podcast, Nonclinical Career Academy courses, MemberClub ("access to everything, forever"), 2 hours of coaching, sponsorship | Podcast/blog -> email -> courses/membership -> coaching | Long-term content engine, email list, sponsor revenue | No prices on the page read; "forever" undefined | https://nonclinicalphysicians.com/start-a-medspa/ |
| + | Small creators on Stan Store (e.g., The Wealth Practice, "Med Spa" course at $199, no refund or syllabus on page) | Low-ticket digital courses ($79-$199) | Social media -> Stan Store | Cheap, simple checkout | No syllabus, no credentials, no refund | https://stan.store/thewealthpractice/p/med-spa |

**What the field does well that Anita should match:** named credentials, a syllabus, a stated refund, one clear first step, free educational content that doubles as lead capture.

**What they do badly that Anita can beat:** fake urgency and countdown timers; unverifiable income claims; no payment-plan clarity; no testimonials, or testimonials with no context; sales pages that skip the legal reality (CPOM, state variation); no one in this set leads with leadership and identity (the "clinician to CEO" shift) with Anita's alignment angle. Moxie's "Be in business for yourself, not by yourself" and the MedSpa Fix "Clinician to Founder" module show that the identity shift resonates.

**Gap:** [NEEDED: Check live competitor pages for any "Clinician to CEO" trademark or naming collision before launch; I found no sign of one in search, but a trademark search was not done.]

---

## 6. Course pricing and structure among similar educators

| Educator / product | Price | Type | Payment plan | Length / structure | Bonuses | Refund | Platform | Source (seen 2026-12-06) |
|---|---|---|---|---|---|---|---|---|
| Empire Medical Training bootcamp | $1,499 (struck from $4,990); $499 per course | One-time | None mentioned | 10 live sessions, recorded; certificate | Portal replays; pairing with paid workshops | 14-day money back | Own "Empire Portal" | https://www.empiremedicaltraining.com/aesthetic-practice-bootcamp |
| AmSpa Virtual Boot Camp | $699 / $649 Basic / $499 Plus | One-time | none stated | 12 recorded sessions (2023 event), 6-month access | none stated | not stated | AmSpa Learning Center | https://learn.americanmedspa.org/p/virtualbootcamp |
| AmSpa live Boot Camp | $995 / $895 members | One-time, event | none | 1 live event | none | 2024 page: all sales final | AmSpa event pages | https://www.americanmedspa.org/?p=20087 (snippet; 2024 terms at https://americanmedspa.org/flbootcamp2024 not read) |
| Elite NP MedSpa Startup Package | $1,597 (retail $1,797); courses $499-$699 | One-time | none mentioned | 3 pre-recorded courses, lifetime access, 25 CE hrs | Templates, forms library, 2-hr bonus session | not stated on page | Teachable | https://courses.elitenp.com/p/medspa-startup-package-ed-2 |
| Medspa CEO Academy | ~$7,997 | Cohort | "flexible payment options" | 90 days | templates, guest masterclasses | not found | Teachable | search snippet, see source row 7 |
| Aesthetic RN Blueprint (Stan Store) | $1,499 (struck from $2,999) | Coaching | not read (page 404 in direct fetch) | 6 weeks | not read | not read | Stan Store | search result only; page not verified |
| NPOwners Club | $27/month | Subscription | n/a | weekly lessons | scripts, replays | non-refundable | Skool | https://www.skool.com/npowners-club-8840/about |
| NNPEN Business Basics Accelerator | not listed on page | Program | not listed | 12 weeks, self-paced | optional mentorship | 48 hrs cancel, less 25% fee (search finding) | WildApricot | https://nnpen.wildapricot.org/business-basics-accelerator |
| Moxie Medspa MBA Launch | Free | Mini-course | n/a | 5 lessons over 5 days, <5 min each | none | n/a | Moxie | https://www.joinmoxie.com/medspa-mba-launch-course |
| IBAN masterclass | Free | Webinar | n/a | 2-3 hours | CE listing via partner associations | n/a | association portals | https://texasgapna.enpnetwork.com/enduring-activities/429-free-healthcare-private-practice-business-masterclass |
| The Wealth Practice "Med Spa" course (Stan Store) | $199 | One-time | none | no syllabus shown | none | not stated | Stan Store | https://stan.store/thewealthpractice/p/med-spa |
| Medspa startup e-guide (Stan Store) | $79 (struck from $129) | One-time | n/a | guide | none | not read | Stan Store | search result only |
| Nonclinical Physicians MemberClub | no price on page | Lifetime access | not stated | courses + 19 summit lectures | 2 hrs coaching | not stated | own site | https://nonclinicalphysicians.com/start-a-medspa/ |

**Patterns (from the above):**
- Self-paced recorded business courses cluster at $199-$1,600; live/cohort or hands-on programs run $1,500-$8,000; entry membership at $27/month; free 2-hour or 5-day mini-courses are the usual top of funnel.
- Refund policies range from 14-day money-back (Empire) to "non-refundable" (NPOwners) to not stated. A stated refund is a differentiator and is also something Anita's checkout needs (intake Q10).
- Few list module counts. Many list hours or number of sessions.
- Payment plans are rarely documented publicly; the premium cohort mentions "flexible payment options".

**Challenge pricing (free vs paid):** I found no independent benchmark. A vendor blog claims free challenges show 3-8% completion and $27-$97 paid challenges show 35-55%, without method (https://communipass.com/blog/paid-challenge-pricing-for-fitness-influencers-2026-tier-strategy/), and one coach reports a $17 paid challenge converting 43% to a membership (https://membership.io/blog/the-paid-5-day-challenge-that-converted-at-43-sarah-williams-coaching-week-playbook). Both are vendor or anecdotal, not evidence. Current Clinician to CEO challenge is on Square at an unknown price. [NEEDED: Q1: is it paid or free, price, live dates or evergreen; her past attendance and conversion numbers. Recommend testing free vs low-paid with her own data.]

---

## 7. Speaking

**How comparable speakers present and price.**
- Bureau listings show topic tagline, a fee range, "travels from" and a check-availability button. Examples: a healthcare executive at $5,000-$7,500; a therapeutic-humor speaker at $20,000-$30,000. (https://keyspeakers.com/speakers/nursing-speakers) Other bureau pages show nurse-focused speakers at $3,000-$15,000 and leadership/resilience speakers at $17,000-$24,000, and healthcare leadership $5,000-$10,000 (via search summary of https://www.executivespeakers.com/speakers-by-topic/healthcare/page/3/ and https://keyspeakers.com/speakers/healthcare-speakers; bureau-listed estimates, not quoted rates).
- Typical healthcare keynote topics: innovation and technology, patient safety and experience, mental health and wellness, healthcare policy, leadership development.
- Anita's current page lists no fee for keynotes, no topics beyond generic phrases and no video. [NEEDED: whether she wants a public fee range or "inquire"; her actual signature talks, audiences, past events, a demo video.]

**What organizers look for (speaker-industry sources; note these come from speaker coaches, bureaus and booking platforms, not an independent survey):**
- A topic relevant to their audience, then a polished demo video, named testimonials from comparable buyers, a one-sheet, and fast responsiveness. (https://speakerflow.com/5-things-planners-look-for-when-hiring-a-speaker/ ; https://thespeakerlab.com/blog/what-event-planners-want-in-speakers/)
- A dedicated "Book Me" page with an inquiry form; one-click actions (book, download one-sheet, watch demo). (https://www.liquidweb.com/blog/speaking-page/)
- Dated testimonials from past planners and audience members. (https://www.leadingauthorities.com/blog/booking-motivational-speaker)

**Implications:** The speaking page needs 3 to 5 titled talks with takeaways and audience, a demo video, a one-sheet download, event logos or names only if real, an inquiry form with date/audience size/budget/format fields, and a response-time promise. Separate the paid 1:1 "discovery call" sessions from event speaking; they are different buyers. [NEEDED: Is the $500 session a consulting product? Should it move to Consulting?]

---

## 8. Regulatory sensitivities (flags for Anita and her attorney; not legal advice)

Anita must have a licensed healthcare/business attorney review the following before anything that touches them is published. Mark these in Sanity as "Review required".

1. **Corporate practice of medicine (CPOM) and ownership.** Rules differ by state. Where CPOM applies, physicians (or physician-owned entities) may need to own medical practices; some states allow NPs/PAs as minority or co-owners; non-clinician owners often use an MSO structure; Illinois was cited as a state where an NP-owned medspa was described as illegal; Florida and Ohio were described as less restrictive. (https://www.americanmedspa.org/news/who-can-own-a-medical-spa/ ; https://www.americanmedspa.org/news/corporate-practice-of-medicine-living-or-dead/ ; https://www.hmpgloballearningnetwork.com/site/thederm/conference-coverage/np-owned-aesthetic-practices-face-expanding-regulatory-and). Site and course copy should never say "anyone can open a medspa" or imply a state-agnostic rule. A state-aware disclaimer and "check your state" prompts are standard (AmSpa itself adds "not legal advice").
2. **Scope of practice and clinical independence are separate from ownership.** "Owning a health care business does not necessarily grant a clinician the authority to practice independently." (https://www.dermatologytimes.com/view/what-nps-should-know-before-opening-a-private-practice-in-2026). The quiz and calculator must not tell users they are "ready" or "allowed" to own anything.
3. **Medical director, supervision, delegation, fee-splitting.** State law governs; licenses can be at risk. (https://www.americanmedspa.org/news/who-can-own-a-medical-spa/ and the AmSpa liability article above.) Consulting copy must not promise to "match" or "provide" a medical director unless she legally can [NEEDED: does she do this?].
4. **Financial claims and the profit calculator.** The calculator output is an estimate; label it so (intake already requires it). FTC: "results not typical" disclaimers do not fix a testimonial that implies ordinary results; business-opportunity-style income claims need substantiation. (https://www.ftc.gov/news-events/topics/truth-advertising/advertisement-endorsements ; https://www.federalregister.gov/documents/2023/07/26/2023-14795/guides-concerning-the-use-of-endorsements-and-testimonials-in-advertising). Do not publish revenue figures, "six-figure" language, or student income results without proof and legal review. [NEEDED: whether any client results exist and are substantiated.] Competitor examples to avoid copying: "launch in as little as 30 days", "average medspa revenue over $1M/year" (Moxie, unsourced).
5. **Testimonials and endorsements.** Real, attributable, consented, dated; disclose any free product, discount, payment or relationship (IBAN's own reviews page carries such a disclosure; https://ibanurses.com). No fake or composite testimonials and no placeholders presented as real. The FTC also has a Consumer Reviews and Testimonials Rule that I could not read in this session [NEEDED: attorney to confirm current requirements].
6. **Health-professional advertising and claims.** Content that touches clinical procedures (injectables, IV therapy, weight loss) may fall under state board advertising rules. Anita is not shown to be a clinical trainer; keep clinical how-to out of scope unless she is qualified. [NEEDED]
7. **CE credit.** Some competitors advertise CE hours (Elite NP: ANCC accredited, per search summary). Do not mention CE unless an accredited provider approves it.
8. **Privacy, health information and email.** The current policies are generic with no date or contact details. Quiz answers and checklist downloads could reveal professional/licensure info; do not collect patient data; Mailchimp double opt-in and clear consent. Refund/terms of sale required before Stripe. (Intake Q10.) CAN-SPAM, state privacy laws: [NEEDED: attorney.]
9. **Financial and legal content on a course marketing site is "educational"**, with visible disclaimers (MedSpa Fix and Nonclinical Physicians both include "not legal/financial advice" language; sources above).

---

## 9. Implications for the site

### 9.1 Positioning
- **Lead with the clinician.** The homepage must say who it is for in the first line ("nurses, NPs, PAs, physicians, therapists who want to own a practice, medspa or wellness business") and use her line "You know how to care for patients. Now it's time to learn how to build the business." as the spine.
- **Differentiator (hypothesis, test with Anita):** owner-identity and leadership first ("Align, Build, Create"), with honest regulatory framing, versus injector-training sales pages and software vendors. This is consistent with "This isn't motivation, it's alignment". Possible mapping: Align (identity, state rules, your why and your model), Build (structure, legal setup, money), Create (launch, team, offers). [NEEDED: confirm with Anita; she has not defined the three words publicly.]
- **Credibility must come before design.** Until she supplies bio, credentials and real proof, the site cannot compete on trust with credentialed competitors. [NEEDED: items in section 3.]
- **Speaking is a separate door** with its own page, topics, video and inquiry form, not a card on the clinician homepage.

### 9.2 Offer ladder (proposed; all prices [NEEDED])
1. Free: Startup Checklist (PDF), Profit Calculator, readiness quiz, 5-email welcome series (already planned).
2. Challenge: Clinician to CEO, 5 days, free or low-ticket [NEEDED: decision].
3. Course(s): [NEEDED: names, prices, structure; Q1]. Market range for recorded business courses: $199-$1,600 (section 6).
4. Consulting/coaching (1:1 or small group): [NEEDED: scope and price].
5. Speaking: inquiry-based.
Clarify what the existing $500 "Discovery Call" sessions are and where they fit. Possible rename or fold into consulting.

### 9.3 Content topics (mapped to cited worries)
Who can own a medspa in my state (with a "talk to an attorney" frame); MSO vs PC structure; how to find and vet a medical director and insurance questions; startup cost and cash-flow runway while credentialing; employee to owner mindset; pricing and profit basics; first 100 patients without hype; leadership and hiring; case studies once real ones exist. Each flagged for legal review where relevant.

### 9.4 What to avoid looking like
Section 10 lists clichés. In short: countdown timers, fake scarcity, "six-figure" and "passive income" claims, injector-bootcamp stock imagery, pink "glow" medspa aesthetic as the default, and software-vendor "Book a Demo" voice.

### 9.5 Recommended primary goal and 3 features
Primary goal (from intake, unchanged): discovery-call bookings, challenge registrations, course enrollments.
1. **A clear homepage path to the challenge and a booked call**, with challenge dates, price, what happens each day, and who it is for, replacing the Square link with on-site checkout/registration.
2. **A tagged email capture system** (free resources and quiz) feeding the welcome series, since no email capture exists today and every competitor's funnel starts with a free resource.
3. **A credibility layer**: real bio and credentials, real (consented) testimonials and case studies, and a stated refund policy and legal disclaimers. This is the largest trust gap relative to credentialed competitors. [NEEDED: Q4, Q5, Q10.]

---

## 10. Industry clichés to avoid (for the designer)

Visual (assumption based on pages reviewed: Moxie, Empire, Stan Store course pages):
- Stock photos of syringes, stethoscopes, smiling model faces, "spa" stone stacks and orchids, white lab coats on blue.
- Pink/rose-gold "glow" palettes and glam-injector imagery (Moxie's "Goddess Glow" style; https://www.joinmoxie.com/cosmetic-nurse).
- Countdown timers, "Spin the Wheel" popups, "Limited time" banners (Empire).
- Screenshots of income dashboards, Lambo/laptop-on-beach coach tropes, dark-mode "guru" layouts.
- Generic "business team around a table" stock (the current site's alt text suggests some of this).

Copy:
- "Six-figure", "launch in 30 days", "passive income", "boss babe", "unlock your potential".
- "Two kinds of practitioners" and "don't get left behind" fear framing (Empire).
- Unsourced industry stats ("booming multi-billion-dollar industry", "over 15% growth").
- "Results not typical" footnotes under big claims.
- Vague leadership jargon ("strategic insight", "measurable direction", "executive presence") that the current site uses and that doesn't say who the work is for.

---

## 11. Opportunities

- Clinician-specific, credible, identity-led alternative to injector bootcamps and software vendors.
- Free 5-day format already exists (Moxie) so it is validated; a stronger live or evergreen challenge with her voice can stand out.
- Plain-language legal orientation ("know the questions to ask your attorney") with appropriate disclaimers is something sales-heavy competitors skip.
- Speaking to healthcare organizations on leadership. No evidence found that this is covered by the competitor set; bureau fees for comparable speakers are $3,000-$30,000 (bureau-listed estimates).
- Owning search for "clinician to CEO", "nurse practitioner medspa owner leadership".
- Members area on her own domain with a calm design, versus Teachable/Skool-hosted competitor pages.
- Strong refund policy clarity: many competitors state none.

---

## 12. Recommendations

1. Rebuild the homepage around the clinician and the challenge; move general consulting/leadership to a secondary position.
2. Build the offer ladder in section 9.2 once Anita sets prices and names (Q1).
3. Make credibility content the first copy deliverable: bio, credentials, real testimonials (consent required), and a plain refund and terms-of-sale page.
4. Keep the "Align, Build, Create" tagline; give it a visible meaning (3-step frame) with Anita's approval.
5. Separate speaking into its own conversion path with video, topics, one-sheet and an inquiry form.
6. Decide the Shop's fate (3 faith/grief products). Options: keep as a small "Books and gifts" page, fold the book into Resources, or retire it with 301s.
7. Add a legal/ethical review step to the content workflow for ownership, scope, financial claims, testimonials and calculator copy.
8. Compare booking tools and video hosts in separate memos (not covered here).

---

## 13. Open questions for the client (answers needed)

| # | Question |
|---|---|
| 1 | What is Anita's clinical and business background (license, degrees, years, whether she has owned a practice/medspa), and which of these may be stated publicly? |
| 2 | Is the Clinician to CEO challenge free or paid, at what price, live-dated or evergreen? What did the 5 days contain, and how many people have attended or converted? |
| 3 | Which courses exist at launch, with names, prices, structure, and refund terms? |
| 4 | What are the $500 "Discovery Call" sessions on the Speaking page: coaching? consulting? Should they move to Consulting? |
| 5 | What is "29-11 Speaks" and "Grieving with Grace" in relation to the clinician business? Keep, move or retire the Shop? |
| 6 | What does "Align, Build, Create" mean as a framework to her? Is there a defined method? |
| 7 | Real testimonials and case studies: are there any, with written permission? What was said on the Consulting page testimonial and who said it? |
| 8 | Which social profiles are live (Facebook, Instagram, YouTube, LinkedIn)? |
| 9 | Speaking: signature talks, past events/audiences, demo video, fee range (public or "inquire"), travel policy. |
| 10 | Brand files (vector logo, colors, fonts, photo originals and usage rights); which photos are original vs stock. |
| 11 | Does she have a healthcare attorney, and will she review legal/financial/licensing content? Does she have a refund policy, terms of sale and privacy policy beyond the generic WordPress pages? |
| 12 | Existing Mailchimp audience and tags; existing booking/video/payment tools (Square currently); who owns each account. |
| 13 | Does she or will she offer medical director matching, state-specific advice, or CE credit? (Each carries regulatory implications.) |
| 14 | WordPress export or admin access for the complete URL and media list; HTTP behavior of `/home`. |
| 15 | Keyword demand data and real customer language: access to past attendee messages, DMs, survey results, or permission to interview 5 clinicians. |

---

## 14. Sources

Client site (all seen 2026-12-06):
- https://anitaleeconsulting.com/home, /about, /consulting, /speaking, /contact, /shop, /product/grieving-with-grace/, /privacy/, /terms/
- https://anitaleeconsulting.com/sitemap.xml, /wp-sitemap.xml, /page-sitemap.xml, /product-sitemap.xml
- https://www.youtube.com/@anitaleeconsulting (page returned no readable content)

Competitors and pricing:
- https://www.empiremedicaltraining.com/aesthetic-practice-bootcamp
- https://learn.americanmedspa.org/p/virtualbootcamp ; https://www.americanmedspa.org/?p=20087 ; https://americanmedspa.org/flbootcamp2024
- https://www.joinmoxie.com/cosmetic-nurse ; https://www.joinmoxie.com/medspa-mba-launch-course ; https://www.joinmoxie.com/post/from-nurse-to-med-spa-owner-launching-the-beauty-haven-medspa
- https://courses.elitenp.com/p/medspa-startup-package-ed-2
- https://ibanurses.com ; https://texasgapna.enpnetwork.com/enduring-activities/429-free-healthcare-private-practice-business-masterclass
- https://nnpen.wildapricot.org/business-basics-accelerator
- https://skyrose-rcs-maa.teachable.com/p/medspaceoacademy
- https://www.skool.com/npowners-club-8840/about ; https://www.skool.com/medspa-fix-1920/about ; https://www.skool.com/medspa-fix-1920/classroom
- https://nonclinicalphysicians.com/start-a-medspa/
- https://stan.store/thewealthpractice/p/med-spa
- https://communipass.com/blog/paid-challenge-pricing-for-fitness-influencers-2026-tier-strategy/ ; https://membership.io/blog/the-paid-5-day-challenge-that-converted-at-43-sarah-williams-coaching-week-playbook (vendor/anecdotal)

Speaking:
- https://keyspeakers.com/speakers/nursing-speakers ; https://keyspeakers.com/speakers/healthcare-speakers ; https://www.executivespeakers.com/speakers-by-topic/healthcare/page/3/
- https://speakerflow.com/5-things-planners-look-for-when-hiring-a-speaker/ ; https://thespeakerlab.com/blog/what-event-planners-want-in-speakers/ ; https://www.liquidweb.com/blog/speaking-page/ ; https://www.leadingauthorities.com/blog/booking-motivational-speaker

Regulatory and audience:
- https://www.americanmedspa.org/news/who-can-own-a-medical-spa/ ; https://www.americanmedspa.org/news/corporate-practice-of-medicine-living-or-dead/ ; https://www.americanmedspa.org/news/physician-liability-in-med-spas/
- https://www.ama-assn.org/practice-management/scope-practice/36-states-lack-regulatory-oversight-med-spas
- https://www.dermatologytimes.com/view/what-nps-should-know-before-opening-a-private-practice-in-2026
- https://www.hmpgloballearningnetwork.com/site/thederm/conference-coverage/np-owned-aesthetic-practices-face-expanding-regulatory-and
- https://www.ftc.gov/news-events/topics/truth-advertising/advertisement-endorsements ; https://www.federalregister.gov/documents/2023/07/26/2023-14795/guides-concerning-the-use-of-endorsements-and-testimonials-in-advertising
- https://www.milbank.org/?p=44439 ; https://dsc.duq.edu/etd/177 ; https://nurse.org/education/nurse-med-spa

Limitations of this research: Several facts above come from search-tool summaries of pages (marked "search summary" or "snippet") rather than full page reads; verify before quoting externally. Reddit and Facebook groups were not reachable. The live site was read as text only, so colors, fonts, logo shape and photo content were not seen. Competitor prices change frequently (Empire showed a sitewide sale ending 2026-12-06).
