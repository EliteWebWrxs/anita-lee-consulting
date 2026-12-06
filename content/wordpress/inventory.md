# WordPress inventory: anitaleeconsulting.com

Extracted 2026-12-06 with GET requests only, through the public REST API (`/wp-json/`), the AIOSEO sitemaps and the rendered HTML. Raw responses are in `raw/`. The scripts are in `scripts/wordpress/` (`fetch-api.mjs`, `crawl.mjs`, `extract.mjs`, `to-sanity.mjs`).

## Platform

- WordPress 7.1.5 on GoDaddy managed hosting (`wpaas`, `godaddy/mwc`, GoDaddy Launch, Airo site designer). Theme: **Twenty Twenty-Five** (block theme).
- **Page builder:** the block editor (Gutenberg) plus **DesignSetGo** blocks (`wp-block-designsetgo-*`: sections, grids, icon buttons, entrance animations, form builder) and GoDaddy **Airo** generated sections (`airo-section-*`). There are no Elementor, Divi or WPBakery shortcodes.
- **Plugins seen in the REST namespaces or HTML:** WooCommerce 11.3.1 (plus WooCommerce Square and GoDaddy Payments/Poynt), All in One SEO 5.0.6.2, Popup Maker, Simply Schedule Appointments (SSA), WPForms (installed; the contact form is a DesignSetGo form, not WPForms), Smash Balloon Instagram Feed, Custom Facebook Feed and Custom Twitter Feeds, MonsterInsights, Jetpack, Akismet, Two-Factor, Object Cache.
- **Blocked or closed:** `menu-items`, `template-parts`, `font-families` and `ssa/v1/appointment_types` return 401. Everything else needed was public. There is no export or admin access. `raw/*.error.json` records each refusal.

## Counts

| Type | Count | Notes |
|---|---|---|
| Pages | 13 | 8 with content, plus cart, checkout, my-account, privacy-2 and terms-2 |
| Posts | 0 | No blog. `/category/uncategorized/` exists with 0 posts |
| Products (WooCommerce) | 3 | Published and purchasable. The shop is **not** empty |
| Product categories / tags | 4 / 22 | Includes a misspelled tag, `encourangement` |
| Popups (Popup Maker) | 2 | "Book A Discovery Call" (an SSA booking embed) and the plugin's example popup |
| Media library items | 61 | 19 are used by content and were downloaded. 42 are unused (listed in media.json, not downloaded) |
| Comments / reviews | 0 | |

## Duplicates and URL problems

- `/home` and `/home/` return **301 → /**. The header and footer nav both link "Home" to `/home`, so every Home click goes through a redirect.
- `/privacy/` and `/privacy-2/` are identical. So are `/terms/` and `/terms-2/`. All four return 200 and all four are in the sitemap. The text is generic WordPress/GoDaddy boilerplate, so it needs Anita's or a lawyer's review.
- `/checkout/` returns 302 → `/cart/` when the cart is empty.
- 42 attachment pages (for example `/coach-anita/` and `/?attachment_id=66`) return 301 to the file itself.
- The popup permalinks `/?post_type=popup&p=181|180` return 404.
- These probes return 404: `/blog/`, `/events/`, `/clinician-to-ceo/`, `/sample-page/`, `/hello-world/`.
- `/feed/`, `/comments/feed/` and `/sitemap.rss` return 200 (both feeds are empty).
- `/author/anita2911/` returns 200 (the WP username is `anita2911`; the user has no bio).

## Offers as currently described (verbatim)

**1. Clinician to CEO: The MedSpa Profit Plan Challenge** (home page, "Events" section)
- On the site: "**Clinician to CEO** is a 5-day challenge created for healthcare professionals ready to start, structure, or scale a medspa, wellness, or aesthetics business with greater clarity and confidence." / "**5 Days. One decision to move forward.**" / "You help patients. **NOW build legacy.**"
- CTA "Register Here" goes to **https://square.link/u/hb2bCiyX** (303 → `checkout.square.site/merchant/ML06JZ9K1WBZV/checkout/WBFBJCER7UQMTXKSS3I23VTP`). After payment, Square redirects to `https://anitaleeconsulting.com`.
- Prices on the Square checkout page (not on the WP site): "General Admission: $97" / "VIP: $197 includes live Q & A". Square variations: General Admission 9700 USD cents, VIP 19700 USD cents. Raw data: `raw/square-checkout-clinician-to-ceo.json`.
- The Square description also says "From Clinician to CEO: The 5-Day MedSpa Profit Plan Challenge". The site's wording differs slightly ("Clinician to CEO: The MedSpa Profit Plan Challenge"). No dates are shown on the site.

**2. Discovery calls** (`/speaking/`). Each CTA "Book the Discovery Call" links to `#popmake-181`, which opens the Popup Maker popup containing the SSA booking widget (appointment type `discovery-call`).
- "Ignite and Inspire": "**1 hour | $500**". Note that the body text calls it "Inspire & Ignite".
- "Breakthrough Blueprint": "**Clarifying Objectives • Establishing Structure • Identifying Barriers**" … "**1 hour | $500**". The body also calls it "Overcoming Obstacles".
- "Leadership Excellence": "**Influence over Authority**" / "**1 hour | $500**".

**3. Consulting** (`/consulting/`): "Strategic Advisory", "Team Facilitation" and "Leadership Support". No prices. All CTAs go to `/contact`.

**4. Speaking** (`/speaking/`): "Keynote Talks", "Workshops" and "Executive Sessions". No prices. "Book Anita Lee" and "Contact Us" go to `/contact`.

**5. Home "Services" cards**: "Strategic Consulting" → `/consulting`, "Speaking Engagements" → `/speaking`, "Leadership Guidance" → `/contact`. The hero CTAs are "Explore Consulting" and "Book Speaking".

**6. WooCommerce products** (`/shop/`). Prices are verbatim from the product pages:
- 29-11 Speaks Journal: **$11.99** (Journals)
- 29-11 Speaks Tumbler: **$24.99** (Retail)
- Grieving with Grace: **$19.99** (Books, Retail). A book, "Grieving With Grace: You Don't Have to Be Strong Here". The product page doesn't name the author; a reader review on the Shop page thanks "Anita Lee".

## Testimonials and quotes (verbatim)

The Shop page (`/shop/`) has a "Customer Reviews" block ("What readers and attendees are saying"). All three cards show 5 stars and use the `Anita-Lee-1.jpg` portrait as the avatar:
1. "It was very rewarding, it was a refresher, and she was honest." Card title "**Sundresses & Sneakers Empowerment Brunch**", attribution "Brunch Attendee".
2. "This book is well written. It is moving, relatable and insightful. I highly recommend it." Card title "**Excellent Work**", attribution "Phrynee via Amazon".
3. "This book is relatable and full of wisdom and warmth. The author addresses some of the realities of grief that we don't acknowledge or allow ourselves to feel. I recommend this book to everyone. Even in your grief you can help someone else. Thank you Anita Lee for helping me!" Card title "**Realities of Grief**", attribution "Juanita via Amazon".

The Consulting page (`/consulting/`) has a block labeled "Testimonial", but the quote is Anita's own: "When strategy and purpose are aligned, organizations can move forward with clarity, confidence, and measurable impact." (attributed "Anita Lee"). It is not a client testimonial.

None of these have documented permission to publish. They are imported as drafts with `permissionToPublish: false`.

## Bio and credential statements (verbatim)

- "Anita Lee is a speaker, entrepreneur, and author committed to helping others gain clarity, build stability, and walk confidently in their purpose." (https://anitaleeconsulting.com/about/)
- "Her work is rooted in real-life experience, practical application, and a deep belief that transformation must be lived—not just learned." (/about/)
- "There was a season when life didn't look aligned." (/about/)
- "Anita Lee Consulting was created to offer entrepreneurs and organizations a credible partner for navigating growth, change, and leadership challenges with clarity and professionalism." (/about/)
- "Three decades in healthcare taught me something valuable: Clinical expertise is not a business strategy." (from the Square checkout description at https://square.link/u/hb2bCiyX, **not** on the WP site)
- "Rooted in the author's experience of losing her mother, this book explores caregiving, family complexity, faith, and learning to live again." (/product/grieving-with-grace/)
- **Missing:** no licence, degree, clinical title (RN/NP etc.), certification, years in business, client names or results appear anywhere on the WP site.

## Video

- On `/consulting/`: YouTube embed "It's Easier to Pay a Coach Than a Fine" (https://www.youtube.com/embed/91DchSMjs3o), by Anita Lee, channel @anitaleeconsulting.
- There is an unused library video: `2026/06/intent_vs_intention_short_.mp4` (720×1280).

## Social links

| Where | Platform | href | Status |
|---|---|---|---|
| Header (all pages) | Facebook | `#` | **Dead** (placeholder) |
| Header (all pages) | Instagram | `#` | **Dead** (placeholder) |
| /contact/ | Instagram | `#` | **Dead** (placeholder) |
| /contact/ | Facebook | `#` | **Dead** (placeholder) |
| /contact/ | YouTube | https://youtube.com/@anitaleeconsulting | 301 → https://www.youtube.com/@anitaleeconsulting, **200** (channel "Anita Lee") |
| /about/ | Instagram feed widget | n/a | **Broken**. Renders "Error: No feed with the ID 1 found." (Smash Balloon, no feed configured) |

No LinkedIn, TikTok or X link exists. The Facebook and Twitter feed plugins are installed but unused. The AIOSEO schema has no `sameAs`.

## Public business contact details

- Email: **info@anitaleeconsulting.com** (/contact/, mailto link "Email Anita Lee")
- Phone: **656-264-3331** (/contact/, plain text, not a `tel:` link)
- Contact form on /contact/ ("Send an Inquiry"): DesignSetGo form with First Name*, Last Name*, Email* and Message*. Submit button "Submit". Success message "Thanks! We will be in touch soon."
- No street address is shown. The Organization schema has only name, URL and description "Align·Build·Create".

## Brand: colours, fonts, logo

Source: the inline theme.json global styles in the rendered HTML (Twenty Twenty-Five with a custom palette).

| Token | Hex | Use seen |
|---|---|---|
| accent / accent-2 | `#236672` | Buttons (`.wp-element-button` background), top bar, logo ring (deep teal) |
| contrast / accent-3 | `#221825` | Main text and dark sections (near-black plum) |
| accent-1 / accent-5 / contrast-3 | `#8BA6B1` | Muted blue-grey. Text on cover/footer sections |
| accent-4 | `#7FD9E4` | Focus outline (light aqua) |
| base / background | `#FFFFFF` | Page background |
| base-2 | `#F5F3F1` | Warm off-white |
| (inline) | `#FFFEF8` | Social icon colour in the header |
| body text | `#000000` | `body { color }` |

- **Fonts:** headings use **Playfair Display** (serif, weight 600, letter-spacing 0.01em). Body uses **Source Sans 3** (sans-serif, weight 300, line-height 1.7). Both are self-hosted by WP's font library; the font-families endpoint returned 401.
- **Logo:** `media/2026_08_Anita-Lee-Consulting-Logo.png` (2000×2000 PNG, used in the header at 180px, alt is empty). It is a round seal: a teal outer ring, "ALIGN · BUILD · CREATE" around the top, "Anita Lee" in script in the centre, "CONSULTING" around the bottom, in dark plum. Three more logo uploads are unused: `2026/08/Anita-Lee-Consulting-Logo-1.png`, `2026/06/Anita-Lee-Consulting-Logo.png` and `2026/06/Anita-Lee-Consulting-Logo-1.png`. **There is no vector logo and no site icon/favicon.**
- **Tagline:** "Align·Build·Create" (site tagline, footer, logo).
- **Brand lines used on the site:** "This Isn't Motivation— This Is Alignment", "Strategic Insight for Growth and Leadership", "You help patients. NOW build legacy."

## Media summary

See `media.json`. 19 images used by content were downloaded (40 MB). Of these, 9 are photos of Anita or her events, 6 are stock-looking images (numeric filenames like `2214304196.jpg` with generic stock captions), 3 are product photos and 1 is the logo. Alt text is missing in the media library for 6 of the used images (logo, `BrandingAnita-96`, `Anita-in-the-office`, `Anita-with-mic-edited`, `Anita-Lee-Empowerment-Brunch-Audience`, `Grieving-With-Grace`). Page-level alt is empty for 6 renders, including the home and consulting hero backgrounds. 12 more photos of Anita (branding sessions, Sundresses & Sneakers events) and 3 Clinician-to-CEO promo graphics sit unused in the library. They were not downloaded; `media.json` lists their URLs.

## Every URL found

### Pages (13)

| URL | Status | Redirects to | Source |
|---|---|---|---|
| / | 200 |  | sitemap:page-sitemap.xml |
| /speaking/ | 200 |  | sitemap:page-sitemap.xml |
| /consulting/ | 200 |  | sitemap:page-sitemap.xml |
| /contact/ | 200 |  | sitemap:page-sitemap.xml |
| /about/ | 200 |  | sitemap:page-sitemap.xml |
| /shop/ | 200 |  | sitemap:page-sitemap.xml |
| /privacy-2/ | 200 |  | sitemap:page-sitemap.xml |
| /privacy/ | 200 |  | sitemap:page-sitemap.xml |
| /terms/ | 200 |  | sitemap:page-sitemap.xml |
| /terms-2/ | 200 |  | sitemap:page-sitemap.xml |
| /my-account/ | 200 |  | api:pages |
| /checkout/ | 302 | /cart/ | api:pages |
| /cart/ | 200 |  | api:pages |

### Products (3)

| URL | Status | Redirects to | Source |
|---|---|---|---|
| /product/29-11-speaks-tumbler/ | 200 |  | sitemap:product-sitemap.xml |
| /product/29-11-speaks-journal/ | 200 |  | sitemap:product-sitemap.xml |
| /product/grieving-with-grace/ | 200 |  | sitemap:product-sitemap.xml |

### Product categories (4)

| URL | Status | Redirects to | Source |
|---|---|---|---|
| /product-category/books/ | 200 |  | sitemap:product_cat-sitemap.xml |
| /product-category/journals/ | 200 |  | sitemap:product_cat-sitemap.xml |
| /product-category/retail/ | 200 |  | sitemap:product_cat-sitemap.xml |
| /product-category/uncategorized/ | 200 |  | api:product_cat |

### Product tags (22)

| URL | Status | Redirects to | Source |
|---|---|---|---|
| /product-tag/grief/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/grieving/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/lined-journal/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/goal-setting/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/reflection-journal/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/daily-journal/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/motivational-gift-plans-and-purpose/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/hot-and-cold-tumbler/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/reusable-straw/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/travel-tumbler/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/goal-setter-gift/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/daily-motivation/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/motivational-drinkware/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/inspirational-gift/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/encouragement-gift/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/loss-and-healing/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/comfort-gift/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/coping-with-loss/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/encourangement/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/grief-support/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/grief-journey/ | 200 |  | sitemap:product_tag-sitemap.xml |
| /product-tag/book/ | 200 |  | api:product_tag |

### Archives (2)

| URL | Status | Redirects to | Source |
|---|---|---|---|
| /category/uncategorized/ | 200 |  | api:categories |
| /author/anita2911/ | 200 |  | api:users |

### Popups (2)

| URL | Status | Redirects to | Source |
|---|---|---|---|
| /?post_type=popup&p=181 | 404 |  | api:popups |
| /?post_type=popup&p=180 | 404 |  | api:popups |

### Attachment pages (61)

| URL | Status | Redirects to | Source |
|---|---|---|---|
| /clinician-to-ceo-medspa-profit-plan-challenge-hero-2/ | 301 | /wp-content/uploads/2026/10/Anita-Lee-MedSpa-CEO-Challenge-Ad-1-edited.png | api:media (attachment page) |
| /clinician-to-ceo-medspa-profit-plan-challenge-hero/ | 301 | /wp-content/uploads/2026/10/Anita-Lee-MedSpa-CEO-Challenge-Ad-1.png | api:media (attachment page) |
| /medspa-profit-plan-challenge-promotional-graphic/ | 301 | /wp-content/uploads/2026/10/Anita-Lee-MedSpa-CEO-Challenge-Ad.png | api:media (attachment page) |
| /anita-lee-consulting-logo-1/ | 301 | /wp-content/uploads/2026/08/Anita-Lee-Consulting-Logo-1.png | api:media (attachment page) |
| /anita-lee-consulting-logo-3/ | 301 | /wp-content/uploads/2026/08/Anita-Lee-Consulting-Logo.png | api:media (attachment page) |
| /brandingsessionpart2-69/ | 301 | /wp-content/uploads/2026/07/Brandingsessionpart2-69-scaled.jpg | api:media (attachment page) |
| /brandingsessionpart2-38/ | 301 | /wp-content/uploads/2026/07/Brandingsessionpart2-38-scaled.jpg | api:media (attachment page) |
| /brandinganita-96/ | 301 | /wp-content/uploads/2026/07/BrandingAnita-96-scaled.jpg | api:media (attachment page) |
| /brandingsessionpart2-19/ | 301 | /wp-content/uploads/2026/07/Brandingsessionpart2-19-scaled.jpg | api:media (attachment page) |
| /anita-lee-consulting-founder-scaled-1/ | 301 | /wp-content/uploads/2026/07/Anita-Lee-Consulting-Founder-scaled-1.jpg | api:media (attachment page) |
| /anita-lee-consulting-founder/ | 301 | /wp-content/uploads/2026/07/Anita-Lee-Consulting-Founder-scaled.jpg | api:media (attachment page) |
| /coach-anita-scaled-1/ | 301 | /wp-content/uploads/2026/07/Coach-Anita-scaled-1.jpg | api:media (attachment page) |
| /coach-anita/ | 301 | /wp-content/uploads/2026/07/Coach-Anita-scaled.jpg | api:media (attachment page) |
| /anita-in-the-office/ | 301 | /wp-content/uploads/2026/06/Anita-in-the-office.png | api:media (attachment page) |
| /anita-with-mic-2/ | 301 | /wp-content/uploads/2026/06/Anita-with-mic-edited.png | api:media (attachment page) |
| /sundresses-and-sneakers-brunch-1-1/ | 301 | /wp-content/uploads/2026/06/Sundresses-and-Sneakers-Brunch-1-1.png | api:media (attachment page) |
| /sundresses-and-sneakers-brunch-2/ | 301 | /wp-content/uploads/2026/06/Sundresses-and-Sneakers-Brunch-1.png | api:media (attachment page) |
| /anitas-hand-with-mic-1-1/ | 301 | /wp-content/uploads/2026/06/Anitas-hand-with-mic-1-1.png | api:media (attachment page) |
| /anitas-hand-with-mic-2/ | 301 | /wp-content/uploads/2026/06/Anitas-hand-with-mic-1.png | api:media (attachment page) |
| /anitas-hand-with-mic/ | 301 | /wp-content/uploads/2026/06/Anitas-hand-with-mic.png | api:media (attachment page) |
| /sundresses-and-sneakers-meet-and-greet/ | 301 | /wp-content/uploads/2026/06/Sundresses-and-Sneakers-Meet-and-Greet.png | api:media (attachment page) |
| /sundresses-and-sneakers-brunch/ | 301 | /wp-content/uploads/2026/06/Sundresses-and-Sneakers-Brunch.png | api:media (attachment page) |
| /anita-lee-consulting-logo-2/ | 301 | /wp-content/uploads/2026/06/Anita-Lee-Consulting-Logo-1.png | api:media (attachment page) |
| /anita-lee-consulting-logo/ | 301 | /wp-content/uploads/2026/06/Anita-Lee-Consulting-Logo.png | api:media (attachment page) |
| /anita-lee-1/ | 301 | /wp-content/uploads/2026/06/Anita-Lee-1.jpg | api:media (attachment page) |
| /anita-lee/ | 301 | /wp-content/uploads/2026/06/Anita-Lee.jpg | api:media (attachment page) |
| /?attachment_id=66 | 301 | /wp-content/uploads/2026/06/29-11-Speaks-Tumbler-scaled.jpeg | api:media (attachment page) |
| /?attachment_id=64 | 301 | /wp-content/uploads/2026/06/29-11-Speaks-Journal-scaled.jpeg | api:media (attachment page) |
| /?attachment_id=62 | 301 | /wp-content/uploads/2026/06/Grieving-With-Grace-scaled.jpeg | api:media (attachment page) |
| /woocommerce-placeholder/ | 301 | /wp-content/uploads/woocommerce-placeholder.webp | api:media (attachment page) |
| /intent_vs_intention_short_/ | 301 | /wp-content/uploads/2026/06/intent_vs_intention_short_.mp4 | api:media (attachment page) |
| /anita-lee-empowerment-brunch-audience/ | 301 | /wp-content/uploads/2026/06/Anita-Lee-Empowerment-Brunch-Audience.png | api:media (attachment page) |
| /anita-with-mic/ | 301 | /wp-content/uploads/2026/06/Anita-with-mic.png | api:media (attachment page) |
| /white-collar-workers-are-meeting-at-meeting-room/ | 301 | /wp-content/uploads/2026/06/1479926256.jpg | api:media (attachment page) |
| /multiethnic-journalists-during-press-campaign-in-conference-room/ | 301 | /wp-content/uploads/2026/06/2148305653.jpg | api:media (attachment page) |
| /cheerful-female-pharmacist-talks-with-customer/ | 301 | /wp-content/uploads/2026/06/694241016.jpg | api:media (attachment page) |
| /man-with-resume-under-his-arm-arrives-for-interview/ | 301 | /wp-content/uploads/2026/06/536080863.jpg | api:media (attachment page) |
| /senior-businessman-holding-digital-tablet-and-looking-at-camera/ | 301 | /wp-content/uploads/2026/06/2238187758.jpg | api:media (attachment page) |
| /business-people-applauding-presentation-at-diversity-conference-2/ | 301 | /wp-content/uploads/2026/06/2239981139-1.jpg | api:media (attachment page) |
| /group-of-business-people-gather-together-for-business-meeting-and-presentation/ | 301 | /wp-content/uploads/2026/06/1610442836.jpg | api:media (attachment page) |
| /business-people-having-corporate-meeting-in-modern-conference-room/ | 301 | /wp-content/uploads/2026/06/2248787456.jpg | api:media (attachment page) |
| /group-of-white-collar-workers-are-meeting-in-meeting-room/ | 301 | /wp-content/uploads/2026/06/2214304196.jpg | api:media (attachment page) |
| /professional-businesswoman-on-phone-in-modern-office-holding-clipboard-and-looking-out-window/ | 301 | /wp-content/uploads/2026/06/2275672551.jpg | api:media (attachment page) |
| /from-the-other-side/ | 301 | /wp-content/uploads/2026/06/520943574.jpg | api:media (attachment page) |
| /confident-business-woman-smiling-in-modern-office-corridor-casual-yet-professional-portrait/ | 301 | /wp-content/uploads/2026/06/2248839026.jpg | api:media (attachment page) |
| /presenting-a-new-business-concept/ | 301 | /wp-content/uploads/2026/06/1728140476.jpg | api:media (attachment page) |
| /coworkers-talking-on-business-meeting-on-office/ | 301 | /wp-content/uploads/2026/06/2028295204.jpg | api:media (attachment page) |
| /arab-guide-addressing-diverse-tourists-in-auditorium/ | 301 | /wp-content/uploads/2026/06/2260203801.jpg | api:media (attachment page) |
| /business-people-applauding-presentation-at-diversity-conference/ | 301 | /wp-content/uploads/2026/06/2239981139.jpg | api:media (attachment page) |
| /creative-team-brainstorming-with-sticky-notes-in-office/ | 301 | /wp-content/uploads/2026/06/2277412745.jpg | api:media (attachment page) |
| /african-american-and-caucasian-project-managers-using-kanban-technique/ | 301 | /wp-content/uploads/2026/06/1467012427.jpg | api:media (attachment page) |
| /inspirational-female-keynote-speaker/ | 301 | /wp-content/uploads/2026/06/2220417534.jpg | api:media (attachment page) |
| /hispanic-woman-politician-gesturing-while-addressing-voters-at-podium/ | 301 | /wp-content/uploads/2026/06/2271564087.jpg | api:media (attachment page) |
| /wide-shot-of-multiethnic-business-team-talking-at-meeting-table-3/ | 301 | /wp-content/uploads/2026/06/1917771195-2.jpg | api:media (attachment page) |
| /discussions-between-business-colleagues-3/ | 301 | /wp-content/uploads/2026/06/2219654342-2.jpg | api:media (attachment page) |
| /positive-audience-reactions/ | 301 | /wp-content/uploads/2026/06/2220417111.jpg | api:media (attachment page) |
| /business-conference-participants-listening-to-a-young-womans-speech/ | 301 | /wp-content/uploads/2026/06/1436667813.jpg | api:media (attachment page) |
| /discussions-between-business-colleagues-2/ | 301 | /wp-content/uploads/2026/06/2219654342-1.jpg | api:media (attachment page) |
| /wide-shot-of-multiethnic-business-team-talking-at-meeting-table-2/ | 301 | /wp-content/uploads/2026/06/1917771195-1.jpg | api:media (attachment page) |
| /discussions-between-business-colleagues/ | 301 | /wp-content/uploads/2026/06/2219654342.jpg | api:media (attachment page) |
| /wide-shot-of-multiethnic-business-team-talking-at-meeting-table/ | 301 | /wp-content/uploads/2026/06/1917771195.jpg | api:media (attachment page) |

### Probes (guessed URLs) (12)

| URL | Status | Redirects to | Source |
|---|---|---|---|
| /home/ | 301 | / | probe |
| /home | 301 | / | probe |
| /blog/ | 404 |  | probe |
| /feed/ | 200 |  | probe |
| /comments/feed/ | 200 |  | probe |
| /events/ | 404 |  | probe |
| /clinician-to-ceo/ | 404 |  | probe |
| /sample-page/ | 404 |  | probe |
| /hello-world/ | 404 |  | probe |
| /wp-login.php | 200 |  | probe |
| /?s=test | 200 |  | probe |
| /sitemap.rss | 200 |  | probe |

### External links checked

| URL | Status |
|---|---|
| https://square.link/u/hb2bCiyX | 303 → Square checkout (200) |
| https://youtube.com/@anitaleeconsulting | 301 → www (200) |
| https://www.youtube.com/embed/91DchSMjs3o | 200 (oEmbed confirms video exists) |
