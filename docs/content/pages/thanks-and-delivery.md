# Thank-you and delivery pages `/thanks/[slug]`, `/subscribed`

All noindex, not in the sitemap, not linked publicly. Each delivers immediately and offers exactly one next step (the challenge), per design-directions section 1. Titles are functional only.

Shared pieces:
- **Confirm-your-email note** (on every signup thank-you): One more step: we've sent you an email to confirm your subscription. Click the button in it so the rest of the series reaches you. Don't see it? Check spam or promotions.
- **Mailchimp-failed note** (only when the upsert failed): You've got the resource, but we couldn't add you to the email list just now. You can try again from the footer form any time.
- **Already subscribed / unsubscribed earlier** (Mailchimp returns compliance state): show the same page with no special message. Never tell a visitor their address is or isn't on the list.

---

## `/thanks/clinician-to-ceo-startup-checklist`

- **Page title:** Your checklist is ready
- **H1:** Your checklist is ready.
- **Body:** Download it now, print it or save it to your phone. Work through it one section at a time; it's built to be used, not read once.
- **Button:** Download the checklist (PDF, [NEEDED: file size once the PDF exists])
- Confirm-your-email note.
- **Next step H2:** Want to work through it with others?
- **Next step body:** The Clinician to CEO challenge is five days on structure, numbers and decisions. General Admission $97, VIP $197 with live Q&A.
- **Next step button:** See the challenge

## `/thanks/medspa-profit-calculator`

- **Page title:** Your worksheet is on its way
- **H1:** Your calculator worksheet is on its way.
- **Body:** [NEEDED: developer to confirm what is emailed. The integration notes say the typed numbers are never sent. If the email can't contain the numbers, use:] You'll get a link back to the calculator and a short guide to reading your results. Your numbers weren't saved or sent anywhere, so keep the tab open or note them down.
- **Button:** Back to the calculator
- Confirm-your-email note.
- **Next step H2:** Turn the numbers into a plan.
- **Next step body:** The Clinician to CEO challenge spends five days on business structure, financial clarity and the decisions behind them.
- **Next step button:** See the challenge

## `/thanks/practice-ownership-readiness-quiz`

The quiz result itself shows on the quiz page; this page is for the email capture on the result.
- **Page title:** Your plan is on its way
- **H1:** Your next-steps plan is on its way.
- **Body:** We'll email the three next steps for your stage, plus the startup checklist to go with them.
- Confirm-your-email note.
- **Next step H2:** Ready to move on one of them?
- **Next step body:** Five days. One decision to move forward.
- **Next step button:** See the challenge

## `/thanks/newsletter` (footer, inline and popup signups)

- **Page title:** You're almost on the list
- **H1:** Check your inbox.
- **Body:** We've sent an email to confirm your subscription. Click the button in it and the startup checklist will be on its way. [NEEDED: decide whether footer/popup signups get the checklist automatically; the popup offers it]
- **Next step button:** See the challenge
- Inline success state (when the form is replaced in place instead of redirecting): **Check your inbox to confirm.** We've sent you a link. Your checklist follows as soon as you click it.

## `/subscribed` (Mailchimp confirmation redirect)

- **Page title:** You're subscribed
- **H1:** You're in. Welcome.
- **Body:** Your email is confirmed. Your first email from Anita is on its way, with your checklist attached if you asked for it.
- **Button:** Download the startup checklist
- **Next step:** Take the free self-check and see where you are on the circle. → `/resources/practice-ownership-readiness-quiz`

## `/thanks/purchase` (Stripe success page)

Never grants access; makes no lookup (integrations.md "Implemented").
- **Page title:** Payment received
- **H1:** Payment received. Thank you.
- **Body:** Your access is being set up now. Within a few minutes you'll get an email with a link to sign in and start. Stripe sends your receipt separately.
- **What to do now:**
  - Look for an email from Anita Lee Consulting. Check spam or promotions if it isn't there in 10 minutes.
  - Already have an account? Sign in with the email you used to pay.
  - Paid with a different email than your account? The email includes a link to add the purchase to your account.
- **Buttons:** Go to sign in · Back to home
- **Help line:** Nothing after 15 minutes? Email info@anitaleeconsulting.com with the email you paid with. Don't send card details.
- **Challenge-specific line** (when the purchase was the challenge): Your challenge details, including [NEEDED: dates and how to join], will be in that email.

## Contact and speaking form success

Inline on their pages; see `contact.md` and `speaking.md`.
