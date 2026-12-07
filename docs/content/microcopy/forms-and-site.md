# Site microcopy: forms, popup, footer, consent, cookie banner

## Navigation

- Primary: Clinician to CEO · Courses · Consulting · Speaking · Resources · About
- Header button: Book a call
- Menu button: Menu / Close menu (accessible names)
- Skip link: Skip to main content
- Homepage speaker link: Booking a speaker? See talks →
- Logo alt / link name: Anita Lee Consulting, home

## Signup form, standard

Used inline, on resource landing pages and in the footer (footer uses the short version below).

| Element | Copy |
|---|---|
| First name label | First name (optional) |
| Email label | Email |
| Email placeholder | none (labels only; placeholders disappear while typing) |
| Interest label | What are you building? |
| Interest options | A private practice · A medspa · A wellness business · An aesthetics business · Not sure yet |
| Button (checklist) | Email me the checklist |
| Button (generic) | Sign me up |
| Sending | Sending… |
| Consent line (under button) | See "Consent line" below |

Interest option → Mailchimp tag: practice → `interest_practice`; medspa → `interest_medspa`; wellness → `interest_wellness`; aesthetics → `interest_aesthetics`; "Not sure yet" → no interest tag.

### Validation and errors

Inline, tied to the field with `aria-describedby`. Shown on submit, then live as the user fixes them.

| Case | Message |
|---|---|
| Email empty | Enter your email address. |
| Email not valid | That email doesn't look right. Check for a typo, like a missing "@" or ".com". |
| Interest empty (if required) | Choose the closest option. "Not sure yet" is fine. |
| Spam check failed (Turnstile) | We couldn't confirm you're not a bot. Please try again. |
| Too many attempts (rate limit) | Too many tries in a row. Please wait a few minutes and try again. |
| Server or Mailchimp error | Something went wrong and you weren't signed up. Your details are still here. Try again, or email info@anitaleeconsulting.com. |
| Not connected yet (no keys, dev only) | Sign-up isn't connected yet. |

### Success (form replaced in place)

**Check your inbox to confirm.** We've sent you a link. Click it and your checklist is on its way.

## Consent line

Shown under every signup button, in readable size, with a link.

> You'll get the checklist and an email to confirm your subscription. After that, Anita sends emails about building a clinician-owned business, about [NEEDED: frequency, e.g. once a week]. Unsubscribe anytime. [Privacy policy]

[REVIEW: Anita/attorney] Confirm wording, frequency and that the privacy policy covers Mailchimp, GA4 and the booking tool.

Short version (footer, popup): Confirm by email. Unsubscribe anytime. [Privacy policy]

## Popup (one popup, timed on mobile / exit-intent on desktop)

Rules from design-directions section 1: never on the homepage first screen, checkout, booking, the challenge page or the member area; once per 30 days after dismissal.

- **Label:** Free · Startup checklist
- **Heading:** Before you go: the Clinician to CEO Startup Checklist
- **Body:** The decisions, setup steps and questions to bring to your attorney and accountant, on one printable list.
- **Fields:** Email (first name optional, hidden on mobile to keep it short)
- **Button:** Email me the checklist
- **Consent:** short version
- **Close button accessible name:** Close
- **Secondary dismiss text link:** No thanks
- **Success:** Check your inbox. Your checklist is on its way once you confirm.
- `form_location`: `popup_timed` / `popup_exit`

## Footer

- **Tagline:** Align · Build · Create
- **Entity line:** Anita Lee Consulting helps healthcare professionals start, structure and scale their own businesses, including practices, medspas, and wellness and aesthetics businesses. Anita Lee also speaks and consults on leadership. [REVIEW: Anita/attorney] (wording reused in schema and bios; she must approve it once)
- **Signup heading:** Get the startup checklist
- **Signup:** Email field · button **Send it** · short consent line
- **Nav column 1 (Work with Anita):** Clinician to CEO · Courses · Consulting · Speaking · Book a call
- **Nav column 2 (Free):** Startup checklist · Profit calculator · Self-check · Blog
- **Nav column 3 (About):** About Anita · Contact · Member sign in
- **Legal row:** Privacy · Terms · Refund policy · Disclaimer · Your privacy choices
- **Disclaimer line:** Educational content, not legal, financial or clinical advice. Read the full disclaimer.
- **Social:** YouTube only until others are confirmed live. [NEEDED: live Instagram, Facebook, LinkedIn URLs]
- **Copyright:** © [year] Anita Lee Consulting
- **Seal alt:** Anita Lee Consulting seal: Align, Build, Create

## Cookie banner

Default: analytics off everywhere until accepted (analytics-plan 6.1).

- **Text:** Can we use Google Analytics? It shows Anita which pages help people. It stays off unless you say yes. [Privacy policy]
- **Buttons (equal weight):** Allow analytics · No thanks
- **Footer link to reopen:** Your privacy choices
- **Settings panel heading:** Your privacy choices
- **Settings panel body:** Analytics (Google Analytics 4): counts visits and which pages are used. No ads, no selling of data. Payment (Stripe) and booking (Cal.com) only load when you use them, because they're needed for the thing you asked for.
- **Toggle label:** Analytics
- **Save button:** Save my choice
- **Saved toast:** Saved. You can change this anytime from "Your privacy choices" in the footer.

[REVIEW: Anita/attorney] Banner wording, the "no selling of data" statement, and whether Stripe/Cal.com need consent (analytics-plan 6.3).

## Disclaimer page `/disclaimer` (short form for linking)

[REVIEW: Anita/attorney] Everything on this site, including the challenge, courses, free tools, emails and blog, is education about running a business. It is not legal, financial, tax, accounting, licensing or clinical advice, and it doesn't create a professional relationship. Rules on who can own and run a medspa, practice or health business differ by state and by licence. Talk to a qualified healthcare attorney, accountant and your licensing board before you make decisions. Calculator results are estimates based only on the numbers you enter. No income or business result is promised or implied.

## Buttons and links (shared)

- Checkout loading: Opening secure checkout…
- Checkout unavailable: Checkout is unavailable right now. Please try again in a few minutes. Nothing was charged.
- Back link on no-nav landing pages: ← All free resources
- Read more: Read the article (never "Click here")
- External link suffix (screen readers): (opens YouTube)

## Generic form states

- Required marker legend: Fields marked * are required.
- Field too long: Please keep this under [N] characters.
- Offline on submit: You're offline. Your details are still here. Try again when you're connected.
