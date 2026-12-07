# Design directions: Anita Lee Consulting

Written 2026-12-06 by the web-designer. Phase 1 deliverable. **No colors, fonts, layouts or motion go into code until Anita (via the developer) approves one direction.** After approval, the full spec goes in `docs/design.md`.

Read before writing: `docs/intake.md`, `docs/research.md`, `docs/seo-plan.md`, `docs/analytics-plan.md`, `content/wordpress/` (pages, media.json, raw HTML/CSS of the live homepage), the images in `content/wordpress/media/`, and `~/web-studio/design-log.md`. The design log has **no past entries yet**, so there were no earlier projects to compare against. Instead, the three directions differ from each other on all six log axes (table in section 6).

Rule used throughout: nothing here invents testimonials, credentials, results, prices or course content. `[NEEDED: ...]` marks what only Anita can supply.

---

## 0. What her brand is today (facts from the live site)

### 0.1 Colors (from the live theme's global styles, `content/wordpress/raw/html/index.html`)

| Live token | Hex | Where it is used today | Contrast (calculated, WCAG 2.x) |
|---|---|---|---|
| `accent-2` / `accent` | **#236672** deep teal | Buttons (`background-color:#236672`), logo outer ring | White on teal **6.53:1** (AA body). Teal on white 6.53, on #F5F3F1 **5.90** |
| `contrast` / `accent-3` | **#221825** plum-black | Body text, headings, logo inner ring and script | On white **17.1:1**, on #F5F3F1 **15.5:1** |
| `accent-1` / `accent-5` / `contrast-3` | **#8BA6B1** slate blue | Minor accents | On white **2.57** (fails text; decoration only). On plum 6.68 |
| `base-2` | **#F5F3F1** warm off-white | Section backgrounds | n/a |
| `accent-4` | **#7FD9E4** light aqua | Minor accents | On white 1.62 (decoration only). On plum **10.6**. On teal 4.03 (large text only) |
| `base` | #FFFFFF | Page background | n/a |

The logo matches: an outer **teal ring (≈#236672)** and **plum-black (≈#221825)** lettering. The rest of the live CSS is the WordPress default palette (pale pink, vivid purple and so on), unused.

### 0.2 Fonts
- **Playfair Display** (headings, weight 600, letter-spacing 0.01em, line-height 1.25) and **Source Sans 3** (body). Both are Google Fonts under the SIL Open Font License (OFL).
- Theme: WordPress **Twenty Twenty-Five** with GoDaddy Airo site-designer sections and DesignSetGo blocks. That explains the generic template look ("Services" with three image cards and so on).

### 0.3 Logo (`media/2026_08_Anita-Lee-Consulting-Logo.png`, 2000×2000 PNG, raster only)
A circular **seal**: a thick teal outer ring, a thin plum inner ring, "**Anita Lee**" in a connected handwritten script in the center, "**ALIGN · BUILD · CREATE**" arched across the top in flared serif small caps, "**CONSULTING**" arched across the bottom in a wide-tracked geometric sans, and two teal dots at 3 and 9 o'clock.
- Problems: there is no vector file. At 32 px the script and arched type become illegible. It has no alt text on the live site.
- What every direction needs: (1) the seal redrawn as SVG [NEEDED: vector original, intake Q3; otherwise redraw it from the PNG with Anita's approval]; (2) a small-size mark for the header, favicon and member app icon. Each direction proposes one built from parts of the seal. We do not change the logo itself.

### 0.4 Photography (her own; one branding session plus events)
| File | What it shows | Notes |
|---|---|---|
| `2026_07_Coach-Anita-scaled-1.jpg` | Anita at a desk in a camel shirt, **teal wall, round brass mirror** behind her, podcast mic | The most on-brand photo: the wall is her teal and the mirror is the seal's circle |
| `2026_07_Anita-Lee-Consulting-Founder-scaled-1.jpg` | Full length, **red** shirt-dress, white wall, motivational word signs | Strong color. The signs ("BE happy", "DREAM big") compete, so crop at the shoulder for large uses |
| `2026_06_Anita-Lee-1.jpg` | Classic portrait, black lace top, wood door frame | 727×1078 only. Good for About and the member avatar, too small for full-bleed |
| `2026_06_Anita-in-the-office.png` | At a desk **writing in a journal**, blue striped shirt, glass cabinets, podcast mic, landscape | The "working on the business" image |
| `2026_06_Anita-with-mic-edited.png` | Holding a handheld mic toward the camera | Speaking hero. The mic is soft-focus and close to the lens |
| `2026_07_BrandingAnita-96.jpg` | Seated Q&A, camel shirt, mic, plant, laughing, 5500 px wide | Best speaking photo, with room for text on the left |
| `2026_06_Anitas-hand-with-mic-1-1.png` | Detail: hand holding a mic, camel sleeve | **Has a visible photographer watermark ("MIRSALGADOPHOTOGRAPHY").** We cannot use it until we have a clean file and confirmed rights |
| `2026_06_Anita-Lee-Empowerment-Brunch-Audience.png` | Her event: an audience of women applauding, teal gift bags | **Identifiable attendees.** Use only with consent [NEEDED] |
| `2026_06_Sundresses-and-Sneakers-Brunch-1-1.png` | Three attendees at her event (Anita is not pictured) | Same consent issue. Low value for a clinician site |
| Unused in the WP library, not downloaded | `Brandingsessionpart2-19/38/69`, `Anita-with-mic.png` (portrait crop), originals of Coach-Anita and Founder | [NEEDED: full-resolution originals from the branding session; there are likely more frames] |

**Stock to drop:** six stock images are used on the live site and about 25 more sit unused in the library ("business team around a table"). None carry over. Product photos (journal, tumbler, book) are not used unless the book page is kept (`docs/seo-plan.md` 2.4).

**Recurring visual motifs in her own photos** (the raw material for all three directions): teal wall, round brass mirror, camel/tan shirt, red dress, black-framed glasses and gold hoops, **microphones** (podcast and handheld), **pen and journal**.

**Limits:** we have only about 7 usable photos of Anita, and new photography is out of scope. Every direction therefore uses typography, color and one graphic device to carry pages that have no photo. No direction repeats the same portrait more than twice in one flow.

### 0.5 Words already on the site that carry over
- "Align · Build · Create" (logo and footer)
- "You know how to care for patients. Now it's time to learn how to build the business." (the challenge, and the strongest line on the site per research 2.4)
- "This isn't motivation. This is alignment."
- "5 Days. One decision to move forward." / "You help patients. Now build legacy."
- Challenge structure: "identify what's keeping you stuck, clarify where you're going, eliminate distractions, and begin building the structure and systems needed to move from clinician thinking to CEO leadership." That is four steps for five days. [NEEDED: the day-by-day plan]
- What Align/Build/Create *means* is not defined anywhere. [NEEDED: Anita's definitions.] Working assumption from research 9.1, for layout only: Align = identity, your why and your model, and knowing your state's rules; Build = structure, legal setup, money; Create = launch, team, offers.

---

## 1. Shared requirements (all directions)

These hold for every direction, so the direction sections only describe how each one looks and behaves.

**Homepage content order (lead with clinicians):**
1. Who it is for, in the first line, plus the primary action (challenge registration) visible on the first mobile screen, with "Book a discovery call" as the secondary.
2. The challenge (what, who, the 5 days, price/dates [NEEDED]).
3. Align/Build/Create as the path, mapped to the free tools (quiz, checklist, calculator), then course, then consulting.
4. Calculator and quiz entry points.
5. Anita (facts only).
6. Proof: renders **only** when real testimonials exist in Sanity. If there are none, the section is absent, never filled with placeholders.
7. A distinct door for speaking (organizers).
8. Email signup (checklist).
9. Footer: Align·Build·Create, nav, "Member sign in", legal, the "educational, not legal or financial advice" link, and verified social links only.

**Accessibility floor:** body text ≥ 4.5:1, large text and UI borders ≥ 3:1. Visible focus at 2 px or more with 3:1 against neighbors. Tap targets ≥ 44×44 px (we design for 48, and 56 for primary actions in the member area). Headings and all key text in HTML. No text baked into images. Real alt text on every photo (fixing the live site's gaps). `prefers-reduced-motion` respected everywhere.

**Fonts:** self-host through `next/font` (no runtime request to Google, which is faster and better for privacy). Subset to Latin, at most 2 families plus 1 utility, and preload only the hero weight.

**Performance floor for the public site:** LCP under 2.5 s on a mid-range phone over 4G, CLS under 0.05, and no more than about 90 KB gz of JS on the homepage before any optional 3D. The hero photo is the LCP image: AVIF/WebP, `sizes` set, priority-loaded.

**Legal/ethics in the UI:** calculator results are labeled "Estimate" next to the number, not only in a footnote. The quiz never says "ready" or "allowed". It reports a *stage*. Disclaimers are readable type (≥ 14 px, ≥ 4.5:1), not grey microcopy.

**Popup rules (from the analytics plan):** one popup, after consent is resolved, once per 30 days after dismissal. On desktop, exit-intent. On mobile, where exit-intent does not exist, a timed trigger (proposal: 45 s or 60% scroll on posts and resources only). It never appears on the homepage first screen, checkout, booking, the challenge page or the member area. On phones it is a bottom sheet, not a centered modal. Escape and a 48 px close button dismiss it, focus is trapped while open and returns afterward.

**No-nav resource landing page** (`/resources/[slug]`, indexable): small logo mark (not a nav), a "← All free resources" text link, H1, what you get, the form, a preview of the resource, a short "who made this" note with Anita's photo, and the disclaimer. One CTA. The thank-you/delivery page (`/thanks/[slug]`, noindex) delivers the file and offers exactly one next step (the challenge).

**Signup forms:** first name (optional), email, and one interest choice for tagging (Practice / MedSpa / Wellness or aesthetics / Not sure yet). Double opt-in message stated before submit. Consent text plus a privacy link. States: idle, focus, typing, invalid (inline message tied by `aria-describedby`), submitting (button keeps its width and shows a spinner plus "Sending"), success (the form is replaced with "Check your inbox to confirm", and focus moves to it), error (keeps input, gives a retry, and offers email as a fallback).

---

## 2. Member area: shared foundation (all directions)

The member area uses the same brand, toned down: no display-size headlines, no decorative motion, no photography except Anita's small avatar on the welcome card. It is designed for **one thumb, 3 to 10 minutes between shifts, poor hospital Wi-Fi, often at night.**

**Layout and reach**
- Mobile: a fixed **bottom bar** (safe-area aware) with 3 items: **Today** (dashboard), **Courses**, **Account**. Labels are always shown, never icon-only. Each target is 56 px tall.
- Primary actions sit in the bottom third. Nothing important is only reachable at the top-left.
- Desktop: the bottom bar becomes a left rail. Content is capped at 720 px.
- Lesson body at 18 px / 1.6, about 65 characters per line.

**Sign in** (`/sign-in`, noindex)
- One field: email. The primary button says "Email me a 6-digit code". Recommend **OTP code** over magic link only: links opened from a phone's email app land in the in-app browser and lose the session. The link is still in the email as a fallback.
- The code input is one field with `autocomplete="one-time-code"` and a numeric keypad. "Use a password instead" is a text link.
- Errors in plain language: "That code expired. We've sent a new one."
- "Bought with a different email?" link → a short form to request linking (handles the intake case).
- Password reset uses the same pattern.

**Dashboard ("Today")**
1. **Resume card**: course, module, lesson title, a progress bar plus "Lesson 4 of 12", "Resume at 6:40" when a video position is saved, and one 56 px button "Continue". It is the only primary button on the screen.
2. Your courses: a list with a progress fraction and a text label ("In progress" / "Complete").
3. Recent downloads (the last 3).

States:
- **Empty** (no courses): "No courses on this account yet", with buttons "See courses" and "Bought with another email? Link it".
- **Access pending** (paid, webhook not yet processed): "Payment received. Setting up your access…", auto-checks every 5 s for 60 s, then "This is taking longer than usual. We've been notified" plus a support link. Never shows paid content before the webhook confirms.
- **Refunded/revoked**: the course moves to "No longer available" with a support link, without blame wording.
- **Loading**: skeleton rows the same height as the real rows (no layout shift).
- **Offline**: a banner "You're offline. Progress will save when you reconnect."

**Course overview**
- Course title, overall progress, and a sticky bottom button "Resume: Lesson 4".
- Modules as accordions (the current module opens by default).
- Each lesson row is 56 px or taller: a status icon **plus text** (Done / In progress / Not started; color is never the only signal), title and duration.
- Locked/drip lessons, if they exist [NEEDED: Q1], show "Opens [date]" in text.

**Lesson page**
- Order on mobile: a slim top bar (back to course, "4 / 12") → **video** 16:9, full-width, not sticky (it would take half the screen) → title → lesson text → **downloads** as full-width rows (file name, type, size, a 48 px download button) → previous/next links at the end of the text.
- **Fixed bottom action bar**: [Mark complete] (primary). After tapping, it becomes ✓ Completed with a small "Undo", and the primary becomes [Next lesson →]. The last lesson shows "Finish course".
- Resume: the video position is saved every 10 s and on pause (via the host's player API); when present it shows a "Resume at 6:40 / Start over" chip.
- **Offline-tolerant:** progress writes are optimistic and queued in `localStorage`, and retry on reconnect. A small status line reads "Saved" / "Saving…" / "Will save when you're back online". Text stays readable once loaded. A video that fails to load shows "Video needs a connection. You can read the notes and download the worksheet now." Paid content is not cached for offline in v1 (security and complexity); revisit later.
- Video loading: the poster is the lesson title on a calm brand field (no photo needed), and the host player loads on tap or idle.

**Account and billing**
Email, display name, sign-in method, **Appearance (System / Light / Dark)**, text size (Default / Large), purchases with receipts (Stripe customer portal link), "Manage subscription" only if subscriptions exist [NEEDED: Q1], support contact, sign out.

**Dark mode (night shifts):** follows the system by default, with a manual override. The night palette is tinted, not pure black, and text is not pure white (less glare in a dark break room). Images are dimmed to 90%. The video area is always dark.

Night palette (shared, calculated):
| Role | Hex | Pair | Ratio |
|---|---|---|---|
| Night background | #111A1D | night text #E8E4DF | **13.9:1** |
| Night surface (cards, bar) | #1B2629 | night text | **12.2:1** |
| Night muted text | #A9B4B7 | on background / surface | **8.3 / 7.3** |
| Night accent (links, buttons, focus) | #7FD9E4 (her aqua) | on background | **10.9** (button text #111A1D on aqua: 10.9) |

Light member palette: background #F5F3F1, text #221825 (15.5), primary button #236672 with white (6.53), muted #5E5459 (6.57 on #F5F3F1).

**Admin view for Anita** (Supabase-backed, behind her login): a searchable member list, what each member owns and the source of access (Stripe / granted), Grant and Revoke buttons with a confirm step, and a last-active date. It is functional and plain in every direction.

**Member motion:** only state feedback. The checkmark draws in 200 ms and the progress bar fills in 300 ms. Under reduced motion, both change instantly.

---

## 3. Direction A: "The Chart"

### Idea
Clinicians already know how to read and write a chart: a structured record with a label column, timestamps, findings and a plan. This direction makes the business look like a chart they are learning to write: every page is a clean, ruled document with a **left label rail** (Align / Build / Create, Day 1–5, Step 01), monospaced timestamps and checkable items. Clinician → CEO is told as *the same discipline, pointed at your own business*: you already document, assess and plan, and now the patient is the practice. It is quiet, credible and useful. It deliberately avoids medical imagery: no crosses, ECG lines, stethoscopes or clinical blue. The reference is the structure of a chart, not how charts look.

**Align, Build, Create** become the three labeled sections of a "plan of care" for the business, each with its own checklist and tool.

### Brand carry-over
- **Colors:** keeps teal #236672 as the action color and plum #221825 as ink. The off-white #F5F3F1 becomes the "paper". One new accent comes from her own red dress in the Founder photo.
- **Fonts:** keeps **Playfair Display** (headlines, unchanged) and **Source Sans 3** (body, unchanged). Adds **IBM Plex Mono** only for labels, timestamps and numbers.
- **Logo:** the full seal in the footer and on resource PDFs. The header mark is the seal's **inner ring with "AL"** in the existing script [needs vector], or, if Anita prefers, the wordmark "Anita Lee" set in Playfair Display. The two teal dots of the seal become the list bullet.
- **Photography:** her photos are treated as "attachments" to the chart (see below).

### Palette
| Role | Hex | Use | Contrast |
|---|---|---|---|
| Paper | #F5F3F1 | Page background | n/a |
| White | #FFFFFF | Form fields, calculator panel | n/a |
| Ink | #221825 | Text, rules | 15.5 on paper |
| Muted ink | #5E5459 *(new)* | Labels, captions | 6.57 on paper, 7.27 on white |
| Rule / field border | #7A6F76 *(new)* | Input borders, table rules | 4.35 on paper (meets 3:1 non-text; **not** for body text on paper) |
| Teal (action) | #236672 | Buttons, links, focus ring | White on it 6.53; on paper 5.90 |
| Signal red | #B23A1E *(new, from her red dress)* | Challenge marker, "Live" tags, the one accent per page | White on it 5.97; on paper 5.40 |
| Slate | #8BA6B1 | Thin decorative rules only | not for text |

### Type
| Role | Font | Size (mobile → desktop) | Notes |
|---|---|---|---|
| H1 | Playfair Display 600 | 2.25rem → 3.75rem, lh 1.1 | Sentence case |
| H2 | Playfair Display 600 | 1.75rem → 2.5rem | |
| H3 | Source Sans 3 700 | 1.25rem → 1.375rem | |
| Body | Source Sans 3 400 | 1.125rem / 1.6 | |
| Label / rail | IBM Plex Mono 500 | 0.8125rem, uppercase, tracking 0.08em | e.g. `ALIGN · 01`, `DAY 3` |
| Numbers (calculator) | IBM Plex Mono 500 | 2rem → 3rem | Tabular figures |
All three are Google Fonts, SIL OFL.

### Spacing and grid
4 px base; scale 4, 8, 12, 16, 24, 32, 48, 64, 96. Mobile: 4 columns, 20 px margins; the rail label sits **above** each block. Desktop: 12 columns, 1200 px max; a **3-column sticky rail** on the left and 8 columns of content. Hairline rules (1 px #7A6F76 at 40% opacity for decoration, full strength for fields). Radii 2 px everywhere (document-like); no pills, no soft cards.

### Image treatment
Straight rectangular crops, no filters (skin tones untouched). A 1 px ink frame and a mono caption below: `FIG. 2 · Anita at her desk`. Portraits are sized like attachments (about 40% width on desktop, full width on mobile at 4:5), never full-bleed behind text. Detail crops (the pen on the journal from the office photo) stretch the small library.

### Homepage wireframe (mobile first)
0. **Header** (56 px): logo mark left; "Book a call" text link and a "Menu" button right. Menu items: Clinician to CEO, Courses, Consulting, Speaking, Resources, About, plus "Member sign in".
1. **Intake (hero).** Rail label `INTAKE`. H1: "You know how to care for patients. Now build the business." Sub (one line): "For nurses, NPs, PAs, physicians and therapists starting, structuring or scaling a practice, medspa or wellness business." Then **"Where are you today?"** with 4 large chips (Exploring / Planning / Launching / Scaling). Tapping one reveals a one-line recommended next step under the chips (Exploring → readiness quiz; Planning → startup checklist; Launching → challenge; Scaling → profit calculator or a call). Below: primary button **"Join the Clinician to CEO challenge"** and the text link "or book a discovery call". On a 390×844 screen the H1, sub, chips and button fit above the fold; the photo comes next.
   Desktop: rail on the left; the intake on the left 6 columns; the office photo (writing in the journal) as `FIG. 1` on the right.
2. **The challenge as a chart.** Rail `CLINICIAN TO CEO`. A 5-row table: `DAY 1`…`DAY 5` in mono, one line each [NEEDED: day plan], with price/format/dates rows [NEEDED]. A signal-red "Next cohort: [NEEDED]" tag only if dates exist. Button: "Save my seat".
3. **Plan of care: Align / Build / Create.** Three ruled sections stacked (not cards). Each has a rail label, a two-sentence meaning [NEEDED: Anita's definitions], a 3-item checklist with real checkboxes (visual only, linked to the matching tool) and one link: Align → quiz, Build → checklist and calculator, Create → courses and consulting.
4. **Tools.** Two rows. "MedSpa profit calculator: run your numbers in 3 minutes (estimate)" with a live mini-preview of one input. "Are you ready to own a practice? 8 questions, find your stage."
5. **About Anita.** `FIG.` black-lace portrait, 3–4 facts in a key/value list (Role: speaker, entrepreneur, author; Book: Grieving with Grace; Background: [NEEDED]; Credentials: [NEEDED]). Link "Her story".
6. **Notes from clients.** Rail `NOTES`. Each quote as a dated chart note (name, role, date, consent flag in the CMS). **Absent until real ones exist.**
7. **Speaking door.** A full-width plum band (the only dark band on the page): "Planning a conference or team event?" with the mic photo and the link "See talks and request availability →".
8. **Startup checklist signup.** Inline form on white. Mono label `FREE · PDF`.
9. **Footer.** Full seal, nav, legal, disclaimer, Member sign in.

### Speaking path (`/speaking`)
The same document system read as a **one-sheet**: talk titles as numbered entries (`TALK 01`), each with audience, format, length and takeaways [NEEDED: topics]; the demo video [NEEDED]; "Download one-sheet (PDF)"; the inquiry form (date, audience size, format, budget range, location) as a two-column form on desktop. Hero: Q&A photo (`BrandingAnita-96`).

### Calculator, quiz, popup, forms, landing page
- **Calculator:** a white "worksheet" panel. Inputs in a ruled list (label left, field right on desktop; stacked on mobile), numeric keypad, units in the field ("$", "/mo"). The result block shows "ESTIMATE · monthly profit" in mono and the number at 3rem with ranges rather than false precision, plus "How this is calculated" (the assumptions, expandable) and the disclaimer. Below it, "Email me this worksheet" (tag `src_calculator`). States: empty (example values shown as placeholders, never pre-filled as if real), invalid (inline), loss result (stated plainly, without red alarm styling, with "What drives this?" tips).
- **Quiz:** one question per screen, a progress line `03 / 08`, answers as 56 px full-width rows, Back always available. The result is the "assessment": stage name, what it means, the next 3 steps as a checklist, the email capture to get the plan, and the disclaimer "This describes where you are in planning. It is not a judgment of eligibility or legal advice."
- **Popup:** a bottom sheet that looks like a tear-off slip: mono label `FREE · STARTUP CHECKLIST`, one line, email field, button. Close at top right.
- **Forms:** labels above fields, 2 px teal focus ring with 2 px offset, errors in signal red with an icon and text.
- **Landing page:** the chart layout without nav; the rail shows `FREE RESOURCE`; a preview of the PDF's first page as `FIG. 1`.

### Motion
| What | Trigger | Duration / easing | Why |
|---|---|---|---|
| Checklist ticks draw | Section enters view (once) | 240 ms, ease-out, staggered 60 ms | Shows "progress", the core promise |
| Rail label stays in place while its section scrolls (desktop) | Scroll | none (CSS sticky) | Wayfinding |
| Calculator numbers count to the result | Calculate | 400 ms, ease-out | Makes the result feel computed |
| Quiz screen change | Answer | 180 ms crossfade | Continuity |
No scroll-jacking, no parallax, **no 3D**. Reduced motion: ticks and numbers appear instantly and crossfades become instant swaps.

### Member area variant
The most natural fit of the three: lessons are "chart entries" with the mono label `MODULE 2 · LESSON 4`, the course overview is a ruled table, and completion is a checkbox tick. In dark mode the rules become #2C3A3E.

### Risks
- It could feel **too clinical or dry** for a brand whose voice is warm and faith-adjacent. Mitigation: Playfair headlines in her voice, the red accent and warm paper.
- It could drift into medical imagery if someone adds an ECG line "for fun". The rule is that the structure is borrowed and the iconography never is.
- It is the least "memorable on first sight". Its distinctiveness is in use, not in a hero moment.

### Relative cost
**Low to medium (1×, the baseline).** Mostly typography and layout; few custom components (rail, checklist, worksheet). The easiest for Anita to edit in Sanity because every block is a structured field.

---

## 4. Direction B: "Full Circle" *(recommended)*

### Idea
Her logo is a seal: a ring with Align · Build · Create around it. Her best photo puts her in front of a **teal wall with a round brass mirror**, the same circle. This direction makes **the ring** the site's one system: the path from clinician to CEO is a full circle (you begin as a caregiver and return as a leader who builds care), and Align, Build and Create are three arcs of it. The ring is not decoration. It is the **progress element** across the whole site: the 5-day challenge is five points on the ring, the quiz result places you on an arc, the calculator result fills a dial, and in the member area each course is a ring that closes as you complete lessons. Deep teal fields (her wall) alternate with warm paper. Brass, from the mirror frame and her gold jewelry, is the one new accent.

**Align, Build, Create:** three arcs of the ring, labeled in the seal's small caps. "Alignment" is literally shown when three tilted rings come into one plane as you scroll (2D by default, optional 3D, see below).

### Brand carry-over
- **Colors:** teal #236672 stays the action color. A deeper teal (#173F47) taken from her office wall becomes the dark field. Plum stays as ink, and her aqua #7FD9E4 becomes the accent on dark backgrounds. Brass is added.
- **Fonts:** headings move from Playfair Display to **Playfair** (the 2023 variable redesign by the same designer, Claus Eggers Sørensen; Google Fonts, OFL). It has an optical-size axis, so headlines can be large and refined while small headings stay sturdy. It is the same family voice, more range. Body stays **Source Sans 3**.
- **Logo:** the full seal in the hero transition and footer. The header mark is the **seal ring with the script "AL"** (or the ring plus "Anita Lee" set beside it). The two teal dots become the ring's "you are here" marker.
- **Photography:** the hero uses the teal-wall/mirror photo so the ring grows out of a real object in her own space.

### Palette
| Role | Hex | Use | Contrast |
|---|---|---|---|
| Deep teal field | #173F47 *(new, from her wall)* | Hero and "room" sections | White on it **11.4**; paper on it 10.3; aqua on it 7.04; brass on it **4.75** (AA) |
| Teal (action) | #236672 | Buttons on light, links | White on it 6.53; on paper 5.90 |
| Paper | #F5F3F1 | Light sections | n/a |
| Mist | #E3ECEE *(new)* | Calculator and quiz panels | Teal on it 5.44; plum on it 14.3 |
| Ink | #221825 | Text on light | 15.5 on paper |
| Brass | #C9A15A *(new, mirror frame / jewelry)* | Ring strokes, buttons **on dark** (plum text on brass 7.12) | On paper 2.17, so **decoration only on light** |
| Brass ink | #8A6420 *(new)* | Brass-colored small text on light (labels, "Estimate") | 4.83 on paper, 5.35 on white |
| Aqua | #7FD9E4 | Links and focus ring on dark | 7.04 on deep teal |
| Slate | #8BA6B1 | Secondary ring track | Large text only on deep teal (4.45) |

Primary CTA: on light, teal with white text; on dark, brass with plum text. Focus: teal ring on light, aqua ring on dark (both ≥ 3:1 against neighbors).

### Type
| Role | Font | Size | Notes |
|---|---|---|---|
| Display / H1 | Playfair (variable), wght 500, opsz max | 2.75rem → 6rem, lh 1.0 | "CEO" set in italic: the one flourish |
| H2 | Playfair, wght 600 | 2rem → 3.25rem | |
| Arc labels | Playfair small caps (`font-variant-caps`), tracking 0.12em | 0.875rem | Echoes the seal's "ALIGN · BUILD · CREATE" |
| Body | Source Sans 3 400 | 1.125rem / 1.65 | |
| UI / buttons | Source Sans 3 600 | 1rem | |
Both are Google Fonts, SIL OFL. **Check before spec:** confirm "Playfair" (not "Playfair Display") is available through `next/font/google` with the opsz axis; if not, self-host the OFL files from the designer's repository.

### Spacing and grid
8 px base; a generous, slightly accelerating scale: 8, 16, 24, 40, 64, 104, 168. Mobile: 24 px margins, a single column; the ring sits at 280 px. Desktop: 12 columns, 1280 px max; **asymmetric**, with the ring anchored off-center (columns 7–12) and text in columns 1–6, swapping sides between "rooms". Shape language: **perfect circles and square-cornered rectangles only**. Buttons are full pills (they read as ring segments); panels have 0 radius. No medium 12 px radius anywhere.

### Image treatment
Rectangular photos in square-cornered frames. A **thin brass ring (1.5 px)** is drawn partly over and partly behind each portrait's edge (masking makes the ring pass behind her shoulder), so the person and the ring share space. No color filters on people. The teal-wall photo is the only full-bleed image. Event photos, if consented, appear as a small strip, not a hero.

### Homepage wireframe (mobile first)
0. **Header** on deep teal (transparent over the hero): ring mark, "Book a call" text link, Menu.
1. **Hero (deep teal room).** Mobile: the teal-wall photo cropped 4:5 at the top (about 45% of the viewport), with the mirror's circle centered behind her. The brass ring stroke traces the mirror and continues past the photo edge into the text area below. Text: eyebrow small caps "FOR NURSES · NPS · PAS · PHYSICIANS · THERAPISTS", H1 "From clinician to *CEO*.", sub (her line) "You know how to care for patients. Now it's time to learn how to build the business." Brass button **"Join the 5-day challenge"** and the aqua text link "Book a discovery call". On a 390×844 screen the eyebrow, H1, sub and button are visible; the photo is cropped tight so they are.
   Desktop: photo full-height on the right half; the ring leaves the mirror and settles around the H1 on the left.
2. **"Where are you on the circle?"** (paper). The ring shows the three arcs labeled ALIGN / BUILD / CREATE. **The real control is a list beside it** (accessible buttons; the ring is a visual echo): Align "Not sure where to start" → readiness quiz; Build "Ready to structure it" → startup checklist and profit calculator; Create "Launching or scaling" → courses and consulting. Tapping an item highlights its arc. Each item has a one-line meaning [NEEDED: Anita's definitions].
3. **The challenge: "Five days around the circle"** (deep teal). Five brass points on a ring, each with Day N plus one line [NEEDED]. The full ring closes when the user reaches the end of the section. Facts row: format / price / dates [NEEDED]. Brass button "Save my seat". The line "5 days. One decision to move forward." (hers).
4. **Tools** (mist). Two square-cornered panels side by side on desktop, stacked on mobile: Calculator (a small dial preview) and Quiz (a small arc preview), each with one button.
5. **About Anita** (paper). The red-dress portrait cropped at the shoulders with the ring overlapping its edge. Pull line: "This isn't motivation. This is alignment." Facts and credentials [NEEDED], link "Her story".
6. **Client words** (paper). One large quote at a time in Playfair italic, with name, role and date. No auto-rotating carousel: a static list of up to 3. **Absent until real ones exist.**
7. **Speaking door** (deep teal, compact). The Q&A photo on the left, "Bring Anita to your event" on the right, with the link to /speaking. Visually separate from the clinician path (different photo, its own room).
8. **Checklist signup** (paper). Inline form beside a small closed seal.
9. **Footer** (deep teal). The full seal at 120 px, nav, Member sign in, legal, disclaimer.

### Speaking path (`/speaking`)
Its own deep-teal hero with the mic-toward-camera photo and H1 "Talks for healthcare teams and the leaders who run them" (draft; needs Anita's approval). Talks as large numbered rows (title, audience, format, outcomes [NEEDED]), demo video [NEEDED] with a captioned poster, one-sheet download, and the inquiry form on mist. The ring appears only as a small "Format: keynote · workshop · executive session" selector. The $500 discovery sessions move off this page (research 7).

### Calculator, quiz, popup, forms, landing page
- **Calculator:** inputs on the left (or top on mobile), result **dial** on the right: a brass arc showing estimated monthly profit within a range, with "ESTIMATE" in brass-ink small caps beside the number. The number is in HTML. The dial is `aria-hidden` and the result is announced via `aria-live`. "See assumptions" expands. Loss results show an empty track and the plain number, with no red. Email capture under the result.
- **Quiz:** one question per screen. The progress ring closes one segment per question (8 segments). The result places a teal dot on the matching arc (Exploring and Planning sit on Align, Launching on Build, Scaling on Create; final mapping [NEEDED] with Anita), shows the stage name, what it means and 3 next steps, the email capture and the disclaimer. Results never say "ready".
- **Popup:** a bottom sheet on mobile, a 480 px panel bottom-right on desktop (not centered and not screen-blocking). A small closed seal, "Get the Clinician to CEO startup checklist", the form. The deep teal version is used on light pages.
- **Forms:** fields 56 px tall, square-cornered, 1.5 px #5E5459 border (6.57:1), teal focus ring. Pill buttons.
- **Landing page:** split paper/deep-teal (stacked on mobile); the left/top has H1, benefits and form; the right/bottom shows the resource cover inside a ring. A small seal mark, no nav, the back link.

### Motion
| What | Trigger | Duration / easing | Why |
|---|---|---|---|
| Ring traces from the mirror into the hero | Page load, after LCP | 900 ms, cubic-bezier(0.65, 0, 0.35, 1) | Connects her real space to the brand mark |
| **Alignment**: three tilted rings rotate into one plane and become the seal | Scroll through section 2 (scroll-linked, at most 1 viewport long) | Linked to scroll, no scroll-jacking | The literal meaning of "Align" |
| Challenge points light up and the ring closes | Section in view | 5 × 120 ms stagger | Shows the 5-day path as one complete loop |
| Calculator dial fills | Calculate | 600 ms ease-out | Result feels earned |
| Quiz segment closes | Each answer | 200 ms | Progress |
**Reduced motion:** every ring is drawn in its final state, the alignment section shows the finished seal with the three labels, and dials appear filled. No content depends on motion.

### 3D (optional; not required for launch)
**Recommendation: build the alignment moment in SVG and CSS 3D transforms first** (three ellipses with `rotateX`/`rotateY` driven by a scroll timeline). That costs about 0 KB of library code and gives about 80% of the effect. Add WebGL only if Anita wants the brass material look.

If WebGL is used:
- **Scene:** three torus rings (brass, teal, aqua), no textures, `MeshStandardMaterial` with a generated room environment (no HDR download). Under 5k triangles, 3 draw calls.
- **Camera:** fixed perspective, a slight drift with the pointer on desktop only.
- **Interaction:** scroll position → rotation (rings come into one plane), nothing else.
- **Budget:** at most 180 KB gz extra JS (plain three.js core, tree-shaken; skip R3F/drei unless the scene grows). Loaded with dynamic import **after LCP and only when the section is near view**. DPR capped at 1.5, `frameloop` on demand (renders only while scrolling), paused off-screen.
- **Gate:** no WebGL when `prefers-reduced-motion`, Save-Data, `deviceMemory` < 4, or WebGL is unavailable. Those cases get the SVG version.
- **Static fallback:** the SVG seal in its aligned state, rendered on the server.
- The canvas is `aria-hidden`; the three labels and their text stay in HTML.

### Member area variant
Each course has a **thin progress ring** (closes as lessons complete) on the dashboard and course overview; it is the only decorative element. Light mode uses paper with a white surface; dark mode uses the shared night palette with brass as a secondary accent (brass #C9A15A on #111A1D is about 8.2:1). Finishing a course draws the full seal once (300 ms; instant under reduced motion), the one celebratory moment, with no confetti.

### Risks
- **Circles are common.** If rings get sprinkled everywhere they become decoration. Rule: the ring appears only where it means progress or the brand path.
- **The deep teal field** must not drift into "dark guru" territory. It stays a mid-dark teal from her actual wall, with paper sections between.
- **Brass fails contrast on light backgrounds**, so it must never be used for text on paper. Brass ink #8A6420 exists for that.
- The hero depends on one photo (Coach-Anita). If Anita dislikes it, the mirror concept weakens. The fallback hero uses the Founder photo with the ring drawn freely.
- The Playfair (variable) font availability needs checking (see Type).

### Relative cost
**Medium (about 1.4× A)** with SVG/CSS rings: a ring component reused in about 6 places, scroll-linked alignment and the dial. **Medium-high (about 1.7×)** if WebGL is added. Sanity editing stays simple: rings are driven by data (number of days, lessons, stage).

---

## 5. Direction C: "Shift Change"

### Idea
Every clinician knows **shift change**: the handoff where responsibility passes from one person to the next. This direction stages the clinician → CEO transformation as a handoff on the page itself: a **split layout** in which the left side speaks in the language of the shift (what you already do: assess, prioritize, care) and the right side shows the same skill as an owner (structure, price, lead). As you scroll, weight shifts from left to right. Typography carries it: big condensed headlines, Anita's own lines in Playfair italic as her voice, and visible **edits**: a clinician phrase is struck through in her red and rewritten beside it. It is bold and editorial, closest to her energy as a speaker, and gives speaking a strong, equal-weight look without taking the homepage from clinicians.

**Align, Build, Create** become the three handoffs: "Align: from employee to owner thinking", "Build: from care plan to business plan", "Create: from caseload to company". These are placeholders for layout only; the final wording is [NEEDED] from Anita.

### Brand carry-over
- **Colors:** teal and plum stay. Camel, from the shirt she wears in three of her photos, becomes the warm field. Her red is used for edit marks.
- **Fonts:** **Playfair Display** stays, now only in italic for Anita's voice (quotes, the rewritten half of each edit). **Source Sans 3 is replaced by Archivo** (variable width 62–125 and weight; Google Fonts, OFL) for headlines (condensed) and body (normal width). This is the largest change of the three and needs Anita's explicit OK.
- **Logo:** the full seal on paper in the footer. The header uses a horizontal lockup, script "Anita Lee" with "ALIGN · BUILD · CREATE" in small caps beside it, drawn from the seal (needs vector).
- **Photography:** **paired crops**: a portrait with a detail crop from the same session (pen on journal, glasses, mic). This stretches the small library and supports the "two sides" idea.

### Palette
| Role | Hex | Use | Contrast |
|---|---|---|---|
| Bone | #FBF8F3 *(new, lighter paper)* | Page | n/a |
| Ink | #221825 | Text | 17+ on bone |
| Camel | #C79A6B *(new, her shirt)* | The "CEO side" field, highlights | Plum on it **6.74**; white on it 2.54 (**never white text on camel**) |
| Teal | #236672 | Buttons, links | White on it 6.53; on bone **6.17** |
| Edit red | #B23A1E *(new)* | Strike-through marks, the challenge tag | On bone 5.64; white on it 5.97 |
| Plum field | #221825 | Speaking door, footer | Aqua on it 10.6; camel on it 6.74; white 17.1 |
| Aqua | #7FD9E4 | Links and focus on plum | 10.6 |
| Muted ink | #5E5459 | Captions | about 7.0 on bone |

### Type
| Role | Font | Size | Notes |
|---|---|---|---|
| Display / H1 | Archivo, wdth 75, wght 800, uppercase | 2.5rem → 7rem, lh 0.95 | Condensed to fit two columns |
| H2 | Archivo wdth 85, 700 | 1.875rem → 3.5rem | |
| Her voice | Playfair Display Italic 500 | 1.5rem → 2.5rem | Quotes, the "rewrite" side of edits |
| Body | Archivo wdth 100, 400 | 1.0625rem / 1.6 | |
| Labels | Archivo wdth 112, 600, uppercase, tracking 0.06em | 0.8125rem | "ON SHIFT" / "IN CHARGE" |
Both are Google Fonts, SIL OFL.

### Spacing and grid
4 px base; scale 4, 8, 16, 24, 32, 56, 88, 144. Mobile: one column; "split" sections become **stacked pairs** with a full-width hairline labeled `HANDOFF ↓` between them. Desktop: two 6-column halves around a 1 px center **seam** that runs down the page (it is the visual "handoff line"); 1360 px max. Radii **0** throughout (hard edges, posters).

### Image treatment
A portrait and a detail crop from the same image shown side by side (desktop) or one after the other (mobile). Full color, no filters. Big crops, edge to edge within their half. Event audiences (if consented) are used only on /speaking.

### Homepage wireframe (mobile first)
0. **Header**: horizontal logo lockup; "Book a call"; Menu. A small **audience switch** sits under the header on the homepage only: "I'm a clinician" (selected by default) / "I'm booking a speaker →" (goes to /speaking). Clinicians stay first; organizers get a path in one tap.
1. **Hero: the edit.** Label "ON SHIFT". The line "You know how to care for patients." in Archivo condensed. Then the label "IN CHARGE" and "Now build the business." in Playfair italic, with a red stroke drawing through a word in the first line. Sub: the audience line. Teal button **"Join the Clinician to CEO challenge"**, text link "Book a discovery call". Mobile: these four lines plus the button fit the first screen; the photo pair (office desk portrait plus pen-on-journal detail) follows. Desktop: text on the left half, photo pair on the right; the seam runs between them.
2. **Three handoffs (Align / Build / Create).** Each is one split row: left (bone) "What you already do" and right (camel) "What you'll build", each with 2–3 lines [NEEDED: Anita's wording], a red edit mark, and a link to its tool (quiz / checklist and calculator / course). On mobile each row is a stacked pair with the `HANDOFF ↓` divider.
3. **The challenge: "Five shifts."** Five numbered columns (a horizontal scroll strip on mobile with visible overflow and buttons, not swipe-only) for Day 1–5 [NEEDED]. A facts bar (price/format/dates [NEEDED]). Button.
4. **Tools.** A split: the calculator on the left, the quiz on the right, each with a large headline and one button.
5. **Anita.** The red-dress portrait cropped at the shoulders, paired with the glasses detail. Her line in Playfair italic: "This isn't motivation. This is alignment." Facts [NEEDED].
6. **Client words.** A large Playfair italic quote across both halves. Absent until real.
7. **Speaking door** (plum field). "Booking a speaker?" with the mic-toward-camera photo and a link. This is the second entry to speaking after the top switch.
8. **Checklist signup** (camel field, plum text).
9. **Footer** (plum): seal, nav, Member sign in, legal, disclaimer.

### Speaking path (`/speaking`)
The strongest speaking page of the three: a poster-scale H1 in Archivo condensed, the Q&A photo full-width, talks as large numbered posters (title, audience, takeaways [NEEDED]), a demo video [NEEDED], the one-sheet and an inquiry form on plum. Consented audience photos could appear here as proof of real events.

### Calculator, quiz, popup, forms, landing page
- **Calculator:** a split. The left is "Your numbers" (inputs) and the right is "The estimate" on camel, with a large Archivo number and "ESTIMATE" label. Assumptions are listed below in plain text. On mobile the result appears below the inputs and the page scrolls to it with focus moved to the result heading.
- **Quiz:** a full-screen "shift" flow: the question in Archivo, answers as stacked 56 px bars, and a step counter "3 of 8". Result: "Your stage: Planning" with the stage name struck and rewritten toward the next stage ("Planning → Launching") to show direction, plus 3 steps, the email capture and the disclaimer.
- **Popup:** a bottom sheet in camel with plum text: "Before you go: the startup checklist" and the form.
- **Forms:** underlined fields (bottom border 2 px #5E5459, 6.6:1) with label above; a 2 px teal focus outline around the whole field with offset. Hard-edged buttons.
- **Landing page:** the bone/camel split with the seam; no nav; benefits on the left, form on the right (stacked on mobile).

### Motion
| What | Trigger | Duration / easing | Why |
|---|---|---|---|
| Red strike draws through the clinician phrase, then the rewrite fades in | Element in view (once) | 350 ms strike (ease-in-out), 250 ms rewrite | Shows the identity shift, the core message |
| The seam's fill moves from left to right through the page | Scroll position (CSS scroll timeline; a static line where unsupported) | Linked to scroll | Weight moves from clinician to CEO |
| Challenge strip snaps | Scroll | Native scroll snap | Mobile usability |
**Reduced motion:** strikes and rewrites appear in their final state and the seam is a static line. **No 3D** in this direction. The idea is typographic.

### Member area variant
Calmer: Archivo at normal width only, no condensed display. A "shift" framing in labels ("Today's lesson"), camel used only for the resume card in light mode. Dark mode uses the shared night palette; the camel resume card becomes the night surface with a camel 2 px top border (camel on #111A1D ≈ 8.0:1).

### Risks
- **The biggest brand change** (Source Sans 3 → Archivo, and a louder look). Anita may feel it is not "her".
- The **strike-through device can read as negative** about clinical work (as if being a clinician is wrong). Copy must frame it as *building on* clinical skill, never erasing it. Anita must approve every edit pair.
- Split layouts are **harder on mobile**. Every split needs a deliberate stacked version, more QA.
- Condensed uppercase hurts readability if overused. Limit it to H1/H2.
- More copy depends on Anita (the paired phrases), which can delay the build.

### Relative cost
**Medium-high (about 1.5× A).** Split-section variants, the strike animation component, the scroll seam and more responsive QA. Sanity needs a paired-phrase block type (two fields plus a style choice), which is still easy for Anita to edit.

---

## 6. Comparison

| | A · The Chart | B · Full Circle | C · Shift Change |
|---|---|---|---|
| Source of the idea | How clinicians document and plan | Her logo seal and the mirror on her teal wall | The clinical handoff at shift change |
| Layout structure | Document with sticky label rail | Asymmetric "rooms", ring off-center | Two halves with a center seam |
| Type pairing | Playfair Display + Source Sans 3 + IBM Plex Mono | Playfair (variable, opsz) + Source Sans 3 | Archivo (condensed) + Playfair Display Italic |
| Palette | Paper, ink, teal, signal red | Deep teal, paper, brass, aqua | Bone, camel, plum, teal, edit red |
| Hero idea | "Where are you today?" intake chips | Ring traced from her mirror, "From clinician to CEO" | A clinician line struck and rewritten |
| Motion style | Minimal: ticks and counters | Scroll-linked ring alignment, dials | Typographic edits, scroll seam |
| Signature element | Label rail and checklists | The ring as progress everywhere | The red edit mark |
| 3D | None | Optional (SVG/CSS first, WebGL later) | None |
| Brand change | Smallest | Small (font upgrade, brass added) | Largest (body font replaced) |
| First-screen CTA clarity (mobile) | Very high (routing chips) | High | High |
| Memorability | Medium | **High** | High |
| Fit for credibility gap (few credentials or proof yet) | **Best**: quiet and factual | Good | Weaker: bold claims need proof behind them |
| Speaking path | One-sheet style, solid | Own teal room, solid | **Strongest** (switch plus posters) |
| Member area fit | **Most natural** | Natural (progress rings) | Good once toned down |
| Performance risk | Lowest | Low (SVG) / medium (WebGL) | Low |
| Anita's editing effort | Lowest | Low | Medium (paired phrases) |
| Relative build cost | **1×** | 1.4× (1.7× with WebGL) | 1.5× |
| Main risk | Too dry | Rings become decoration | Feels negative or not "her" |

### Recommendation: **B · Full Circle**, launched with SVG/CSS rings (no WebGL in v1)

- It **evolves rather than replaces**: same teal, same plum, same Playfair family (upgraded), same body font, and the logo's own ring becomes the system. A returning visitor will recognize her.
- The ring does real work: it shows the challenge's 5 days, the quiz stage, the calculator result and member progress, so it explains the offer ladder instead of decorating it.
- It is the most memorable of the three at a moderate cost, and it stays fast because the alignment effect needs no 3D library.
- **Borrow from A:** add A's "Where are you today?" stage chips to B's hero or right below it (they double as quiz pre-tagging and route each stage to the right tool).
- **Borrow from C:** the homepage audience switch for organizers ("Booking a speaker? →") as a small link under B's header.
- Revisit WebGL after launch only if analytics show the homepage needs a stronger moment.

---

## 7. What Anita needs to provide

**For every direction**
- Vector logo (SVG/AI/EPS) or approval to redraw the seal as SVG; which script font the logo uses, if known (intake Q3)
- Full-resolution originals of the branding session (several frames are in the WP library but not on the site) and confirmation she holds usage rights; photographer credit wording
- A clean, unwatermarked "hand with mic" file (the current one carries the photographer's watermark)
- Written consent from identifiable event attendees, or we don't use those two event photos
- Her definitions of Align, Build and Create
- Challenge details: the day-by-day plan, price or free, dates or evergreen (Q1)
- Credentials and bio facts she approves for publication (Q5)
- Real testimonials with permission (Q4); until then the section stays hidden
- Speaking: talk titles, audiences, a demo video, a one-sheet if one exists, a fee approach (Q9)
- Which photo she likes most of herself (it decides the hero)

**A · The Chart:** OK on IBM Plex Mono as a third utility font; the 5-day plan in short "chart line" form; OK on the red accent from her dress.

**B · Full Circle:** OK on using the ring as the site system and on the new brass accent; OK on the Coach-Anita (teal wall) photo as the hero; OK on Playfair (the newer variable version) replacing Playfair Display for headings. If WebGL is wanted later: nothing extra from her.

**C · Shift Change:** OK on replacing Source Sans 3 with Archivo and on a bolder look; 3–6 "what you already do → what you'll build" phrase pairs in her own words (she approves each one, because the strike-through device needs care); 2–3 more detail shots from the branding session if they exist.

---

## 8. Notes for the next phase (after approval)
- The full spec (`docs/design.md`) will include tokens, every component state, the motion table and the design-log entry.
- Fix on the new site: alt text for the logo and every photo; drop all stock imagery; no Instagram feed embed (it errors today and slows the page).
- Run a contrast check in the browser on the built palette. The ratios above were calculated from the hex values with the WCAG 2.x relative-luminance formula and should match, but the built CSS is what counts.
