# Member area microcopy

Calm, short, one thumb, 3 to 10 minutes between shifts. No exclamation marks except the course-complete moment. No blame wording. All pages noindex. Page titles are functional (`{Page} | Members`).

Bottom bar (mobile) / left rail (desktop): **Today** · **Courses** · **Account**

---

## Sign in `/sign-in`

- **H1:** Sign in
- **Body:** Enter the email you used to buy or join. We'll send you a 6-digit code.
- **Email label:** Email
- **Button:** Email me a 6-digit code
- **Sending:** Sending your code…
- **Text links:** Use a password instead · Bought with a different email?
- **Note:** New here? You'll get access automatically when you buy a course or the challenge. There's no separate sign-up.

### Enter code `/sign-in/code`

- **H1:** Check your email
- **Body:** We sent a 6-digit code to **{email}**. It expires in [NEEDED: developer to confirm expiry, e.g. 10 minutes].
- **Code label:** 6-digit code
- **Button:** Sign in
- **Checking:** Checking…
- **Links:** Send a new code · Use a different email
- **Resend cooldown:** You can ask for a new code in {seconds} s.
- **Resent:** New code sent. Use the latest one.
- **Fallback note:** The email also has a sign-in link if that's easier.

| Error | Message |
|---|---|
| Wrong code | That code didn't match. Check the latest email and try again. |
| Expired code | That code expired. We've sent a new one. |
| Too many tries | Too many tries. Wait a few minutes, then ask for a new code. |
| Code not 6 digits | Enter all 6 digits. |
| No account for email | We'll send a code if that email has an account. Not getting one? Use the email you paid with, or contact us. (Never confirm whether an account exists.) |
| Network | Couldn't reach the server. Check your connection and try again. |

### Password sign-in `/sign-in/password`

- **H1:** Sign in with a password
- **Labels:** Email · Password
- **Show/hide toggle:** Show password / Hide password
- **Button:** Sign in
- **Links:** Forgot your password? · Email me a code instead
- **Error (wrong email or password):** That email and password don't match. Try again, or sign in with a code.

## Reset password `/reset-password`

- **H1:** Reset your password
- **Body:** Enter your email and we'll send a link to set a new password.
- **Button:** Send reset link
- **Sent:** If that email has an account, a reset link is on its way. It expires in [NEEDED: expiry].
- **Link:** Back to sign in

### Set new password `/reset-password/update`

- **H1:** Choose a new password
- **Labels:** New password · Confirm new password
- **Hint:** At least [NEEDED: minimum, e.g. 8] characters.
- **Button:** Save new password
- **Success:** Password saved. You're signed in.
- **Errors:** Passwords don't match. · That password is too short. · This reset link has expired. Ask for a new one.

## "Bought with a different email?" (link request)

- **H1:** Bought with a different email?
- **Body:** Your access email has a link that adds the purchase to the account you're signed in to. Open that email and tap **Add to my account**.
- **If they can't find it:** Can't find the email? Send us the email address you paid with and we'll link it for you. Don't send card details.
- **Fields:** Email you paid with · Anything else (optional)
- **Button:** Send request
- **Success:** Thanks. We'll link your purchase and email you within [NEEDED: response time].

## Claim link `/claim/[token]`

- **H1:** Add a course to your account
- **Valid:** You're signed in as **{email}**. Add this to your account?
  - List of course titles
  - **Button:** Add to my account
  - **Secondary link:** Not you? Sign out and use another account
- **Added (success):** Done. **{course}** is now in your courses. Button: **Start now**
- **Signed out:** Sign in to the account you want to add this purchase to. You'll come straight back here.
- **Used:** This link has already been used. If the course isn't in your account, contact us.
- **Expired:** This link has expired. Contact us and we'll add the course for you.
- **Invalid:** This link isn't valid. Check you copied the whole link, or contact us.
- **Error on confirm:** We couldn't add the course. The link may have been used already.
- **Links on every error state:** Go to your courses · Contact us

## Dashboard "Today" `/members`

- **Greeting:** Welcome back, {first name}. (No name: Welcome back.)
- **Resume card:**
  - Eyebrow: Pick up where you left off
  - {Course} · Module {n}
  - **{Lesson title}**
  - Progress text: Lesson {n} of {total}
  - Video note (if saved): Resume at {m:ss}
  - **Button:** Continue
- **Your courses (H2):** Your courses
  - Row: {Course} · {done} of {total} lessons · In progress / Complete / Not started
- **Recent downloads (H2):** Recent downloads
  - Empty: Files you download from lessons will show here.

### States

| State | Copy |
|---|---|
| Empty (no courses) | **No courses on this account yet.** If you've bought something, it may be under another email. Buttons: **See courses** · **Bought with another email? Link it** |
| Access pending (paid, webhook not processed) | **Payment received. Setting up your access…** This usually takes under a minute. |
| Pending, after 60 s | **This is taking longer than usual.** We've been notified. You'll get an email as soon as it's ready, or contact us. |
| Refunded / revoked course | **No longer available.** This course isn't active on your account. Questions? Contact us. |
| Suspended (dispute) | **Access paused.** There's an open question about this payment. Contact us and we'll sort it out. |
| Expired (if access periods exist) | **Access ended on {date}.** Contact us if you think this is wrong. |
| All courses complete | You've finished everything here. Nice work. See what else is available → |
| Loading | (skeleton rows; screen-reader text "Loading your courses") |
| Offline banner | You're offline. Progress will save when you reconnect. |

## Course overview `/members/courses/[course]`

- **H1:** {Course title}
- **Progress line:** {done} of {total} lessons complete
- **Sticky button:** Resume: Lesson {n} · (not started) Start the course · (complete) Review the course
- **Module heading:** Module {n}: {Module title} · {done}/{total}
- **Lesson row status text:** Done · In progress · Not started
- **Locked lesson (drip, if used):** Opens {date}
- **Duration:** {mm} min
- **Course complete banner:** **Course complete.** You finished {Course}. Your lessons and downloads stay here for you. [NEEDED: access period wording if access isn't lifetime]

## Lesson page `/members/courses/[course]/[lesson]`

- **Top bar:** ← {Course} · {n} / {total}
- **Video play button accessible name:** Play lesson video: {title}
- **Resume chip:** Resume at {m:ss} · Start over
- **Video failed (offline):** Video needs a connection. You can read the notes and download the worksheet now.
- **Video unavailable (server):** Video is temporarily unavailable. Your progress is saved.
- **Downloads heading:** Downloads
  - Row: {file name} · {type} · {size} · button **Download**
  - Download accessible name: Download {file name}
  - Download failed: Download didn't start. Try again, or check your connection.
  - Download not allowed (access lost): This file isn't available on your account.
- **End of text links:** ← Previous lesson · Next lesson →
- **Bottom action bar:**
  - **Mark complete**
  - After tap: ✓ Completed · Undo
  - Primary then becomes: **Next lesson →**
  - Last lesson: **Finish course**
- **Save status line:** Saved · Saving… · Will save when you're back online
- **Undo toast:** Marked as not complete.

## Account `/members/account`

- **H1:** Account
- **Sections and labels:**
  - Email: {email} · Change email
  - Name: Display name · Save
  - Sign-in method: Email code · Password (Set a password / Change password)
  - Appearance: System · Light · Dark
  - Text size: Default · Large
  - Purchases and receipts: **Receipts and payment methods** (opens Stripe)
    - No customer: No purchases on this account yet. Courses given to you directly don't have receipts.
    - Billing unavailable: Billing is unavailable right now. Try again in a few minutes.
  - Manage subscription (only if subscriptions exist): Manage subscription
  - Help: Questions about your course or a payment? Email info@anitaleeconsulting.com.
  - **Sign out**
- **Change email confirmation:** We've sent a confirmation link to {new email}. Your email won't change until you click it.
- **Saved toast:** Saved.

## Not allowed (403 / no access)

- **H1:** This course isn't on your account.
- **Body:** You're signed in as **{email}**. If you bought it with a different email, you can link it.
- **Buttons:** See the course · Bought with another email? · Go to your courses

## Signed out on a member page

Redirect to sign in with the note: **Sign in to continue.** You'll go straight back to where you were.

## Errors

| Case | Copy |
|---|---|
| Lesson not found | We couldn't find that lesson. It may have moved. Go back to the course. |
| Server error | Something went wrong on our side. Your progress is saved. Try again in a minute. |
| Session expired | You've been signed out. Sign in again to continue. |
| Progress save failed (after retries) | We couldn't save your progress. We'll keep trying while this page is open. |

---

## Admin labels `/admin` (Anita only)

Plain and functional.

- **Nav:** Members · Needs attention · Activity log
- **Members list H1:** Members
  - Search label: Search by name or email
  - Columns: Name · Email · Courses · Last active · Joined
  - Empty search: No members match "{query}".
- **Member detail H1:** {name or email}
  - Section: Access
  - Columns: Course · Status · Source · Since · Note
  - Status values: Active · Pending (not signed up yet) · Revoked · Paused
  - Source values: Purchase · Granted by admin · Complimentary
  - Revoke reasons shown: Refunded · Disputed · Subscription ended · Payment failed · Removed by admin
  - Section: Orders (Stripe reference, date, amount, status: Paid / Pending / Failed / Refunded / Partly refunded / Disputed)
- **Grant access:** button **Grant access**
  - Fields: Course · Member or email · Type (Granted / Complimentary) · Note (optional)
  - Confirm: Give **{name/email}** access to **{course}**? They'll see it next time they sign in. (Email with no account: they'll get it when they sign up with this email.)
  - Buttons: Grant access · Cancel
  - Success: Access granted.
- **Revoke access:** button **Revoke**
  - Confirm: Remove **{course}** from **{name/email}**? They'll lose access right away. This is logged.
  - Note field: Reason (required)
  - Buttons: Revoke access · Cancel
  - Success: Access revoked.
- **Restore access:** button **Restore** · Confirm: Restore **{course}** for **{name/email}**? · Success: Access restored.
- **Needs attention H1:** Needs attention
  - Item types: Paid but access not granted · Partial refund (decide on access) · Dispute won (restore access?) · Email or tag failed after retries · Subscription refund
  - Empty: Nothing needs your attention.
- **Activity log H1:** Activity log
  - Columns: When · Who · What · Course · Reason
  - Actors: You · System (Stripe) · {admin name}
- **Errors:** You don't have permission to do that. · That course key doesn't exist in Sanity. · Couldn't save. Try again.
