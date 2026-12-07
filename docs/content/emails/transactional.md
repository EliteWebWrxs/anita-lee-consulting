# Member and transactional emails

Plain text first (the templates in `lib/email/templates.ts` are plain text). Links on their own line. No health information, no internal ids, no amounts other than what the buyer paid. Stripe sends the official receipt; our emails only mention it.

**From:** Anita Lee <[NEEDED: sending address on the verified subdomain]>
**Reply-to:** info@anitaleeconsulting.com [NEEDED: confirm replies should go there]

**Sign-off (all emails):**
```
Anita Lee
Anita Lee Consulting
Align · Build · Create
```

**Footer (all transactional emails):**
```
You're getting this because of a purchase or account at anitaleeconsulting.com. Questions? Reply to this email.
```

---

## 1. Access ready (`accessReadyEmail`: buyer already has an account)

**Subject:** You're in: {first item}
**Preview:** Sign in and start whenever you're ready.

```
Hi {first name, or "there"},

Thank you. Your payment went through and your access is ready.

You now have access to:
- {item}

Amount paid: {amount}. Stripe emails your official receipt separately.

Sign in to start:
{signInUrl}

Sign in with this email address. We'll send you a 6-digit code, no password needed.

Your place is saved as you go, so you can start on a break and pick up later.

{sign-off}
```

## 2. Account setup and claim (`accessInviteEmail`: no account yet, or paid with a different email)

**Subject:** Set up your account to start {first item}
**Preview:** One step and you're in.

```
Hi {first name, or "there"},

Thank you. Your payment went through.

Your purchase:
- {item}

Amount paid: {amount}. Stripe emails your official receipt separately.

New here? Set up your account with this email address:
{setupUrl}

Already have an account under a different email? Sign in to that account first, then open this link to add the purchase to it:
{claimUrl}
(This link works once and expires in {claimDays} days.)

If neither link works, reply to this email with the address you paid with and we'll sort it out.

{sign-off}
```

## 3. Purchase receipt note (one line, used in 1 and 2)

```
Amount paid: {amount}. Stripe emails your official receipt separately.
```

## 4. Payment didn't go through (`paymentFailedEmail`: async/bank payment failed)

**Subject:** Your payment didn't go through
**Preview:** Nothing was charged and no access was given. Here's how to try again.

```
Hi {first name, or "there"},

Your bank payment for the order below didn't complete. Nothing was charged, and no access was set up.

- {item}

You can try again here, with the same or a different payment method:
{retryUrl}

If you think this is a mistake, check with your bank, or reply and we'll help.

{sign-off}
```

## 5. Refund confirmation (new template; not built yet)

[NEEDED: developer to add a `refundConfirmedEmail` outbox kind, or rely on Stripe's refund receipt only. If Stripe's receipt is enough, skip this email.]

**Subject:** Your refund for {item} is on its way
**Preview:** It can take 5 to 10 business days to show on your statement.

```
Hi {first name, or "there"},

Your refund of {refund amount} for {item} has been issued to your original payment method. Banks usually take 5 to 10 business days to show it.

{if full refund}
Your access to {item} has ended. Anything you downloaded is yours to keep.
{end}

{if partial refund}
Your access to {item} stays active.
{end}

Thank you for giving it a try. If there's something we could have done better, I'd like to hear it. Just reply.

{sign-off}
```

[REVIEW: Anita/attorney] "5 to 10 business days" is Stripe's general guidance; confirm before use. "Anything you downloaded is yours to keep" must match the refund policy. The partial-refund access rule is [NEEDED: Anita's refund policy].

## 6. Challenge welcome: General Admission

Sent with, or right after, the access email when the purchase is `challenge:ga`. [NEEDED: developer to decide whether this is a Resend template on purchase or a Mailchimp automation on the `cust_challenge` tag. Mailchimp only works for buyers who opted in, so Resend is safer.]

**Subject:** You're registered: Clinician to CEO starts {start date}
**Preview:** Your dates, how to join and one thing to do before Day 1.

```
Hi {first name},

You're in. Welcome to Clinician to CEO: The 5-Day MedSpa Profit Plan Challenge.

You know how to care for patients. Over the next five days, we work on building the business.

Your dates:
Day 1: [NEEDED: date, time, time zone]
Day 2: [NEEDED]
Day 3: [NEEDED]
Day 4: [NEEDED]
Day 5: [NEEDED]

How to join:
[NEEDED: platform and link, or "your link comes the day before"]

Before Day 1:
[NEEDED: one small task, e.g. "Write down the one decision you keep putting off." Anita to choose.]

Can't make a session live? [NEEDED: replay policy]

Your ticket is General Admission. Want live Q&A with me? You can upgrade to VIP here:
[NEEDED: upgrade link and whether upgrades are offered]

See you on Day 1.

{sign-off}
```

## 7. Challenge welcome: VIP

Purchase `challenge:vip`.

**Subject:** You're registered as VIP: Clinician to CEO starts {start date}
**Preview:** Your dates, your live Q&A time and how to join.

```
Hi {first name},

You're in, and you're VIP. Welcome to Clinician to CEO: The 5-Day MedSpa Profit Plan Challenge.

You know how to care for patients. Over the next five days, we work on building the business.

Your dates:
Day 1: [NEEDED: date, time, time zone]
Day 2: [NEEDED]
Day 3: [NEEDED]
Day 4: [NEEDED]
Day 5: [NEEDED]

Your live Q&A:
[NEEDED: date(s), time, length, link]
Bring a real question about your business. That's what this time is for.

How to join:
[NEEDED: platform and link]

Before Day 1:
[NEEDED: same task as GA]

Can't make a session live? [NEEDED: replay policy]

See you on Day 1.

{sign-off}
```

## 8. Speaking inquiry auto-reply (new; not built yet)

[NEEDED: developer to confirm an auto-reply to the sender is wanted. Integrations currently email Anita only.]

**Subject:** Thanks for your speaking inquiry
**Preview:** Anita will reply within [NEEDED: reply time].

```
Hi {name},

Thank you for thinking of Anita for {event name, or "your event"}. Your inquiry has reached her, and she'll reply within [NEEDED: reply time].

Here's what you sent:
Organization: {organization}
Date(s): {dates}
Format: {format}
Location: {location}

If anything changes in the meantime, just reply to this email.

Anita Lee Consulting
```

(The auto-reply should not echo the free-text message back, to keep any sensitive detail out of a second email.)

## 9. Contact form auto-reply (new; not built yet)

**Subject:** We got your message
**Preview:** Anita will reply within [NEEDED: reply time].

```
Hi {name},

Thanks for getting in touch. Your message has reached Anita, and she'll reply within [NEEDED: reply time].

While you wait:
- Building a business? The free startup checklist is here: {checklist URL}
- Want to talk it through? Book a discovery call: {book URL}

Anita Lee Consulting
```

## 10. Supabase Auth emails (configured in the Supabase dashboard)

### Sign-in code (OTP)
**Subject:** Your sign-in code: {{ .Token }}
```
Your 6-digit code for Anita Lee Consulting is:

{{ .Token }}

It expires in [NEEDED: expiry]. If you didn't try to sign in, you can ignore this email.

Prefer a link? Sign in here:
{{ .ConfirmationURL }}
```

### Invite (admin grant with no account)
**Subject:** You've been given access to a course
```
Hi,

Anita Lee has given you access to a course at anitaleeconsulting.com.

Set up your account with this email address:
{{ .ConfirmationURL }}

{sign-off}
```

### Password reset
**Subject:** Reset your password
```
Someone asked to reset the password for this email at anitaleeconsulting.com. If it was you, set a new one here:

{{ .ConfirmationURL }}

The link expires in [NEEDED: expiry]. If it wasn't you, ignore this email. Your password stays the same.
```

### Email change
**Subject:** Confirm your new email address
```
Confirm that you want to use this address for your account at anitaleeconsulting.com:

{{ .ConfirmationURL }}

If you didn't ask for this, ignore this email and nothing will change.
```

[NEEDED: developer to check the exact Supabase template variables for the installed version.]
