# Book a call `/book`

## SEO

- **Title:** Book a Discovery Call | Anita Lee Consulting
- **Meta description:** Book a discovery call with Anita Lee to talk about the practice, medspa or wellness business you're building, and the right next step for you.

---

## Hero

**H1:** Book a discovery call

**Subhead:** A [NEEDED: length, e.g. 30-minute] call about the business you're building and what would help most right now. [NEEDED: free or paid; if free, add "No cost."]

**What to expect:**
- Pick a time below. You'll get a confirmation and a reminder by email.
- Answer a few questions about your role and your business. It takes about two minutes.
- On the call, Anita listens, asks questions and tells you honestly which next step fits: consulting, the challenge, a course or a free tool. [NEEDED: Anita to confirm this is how her discovery calls run]

**Privacy line (above the embed, required):** Please don't include patient information or your own health information in your answers.

[Cal.com embed]

**Embed fallback (embed fails to load):** The calendar didn't load. Book on Cal.com instead, or send a message and Anita will reply with times.
Buttons: **Book on Cal.com** · **Send a message**

**Small print:** Booking for a speaking engagement? Use the speaking form instead. → `/speaking#inquiry`

## Cal.com event type: "Discovery Call" (slug `discovery-call`)

- **Event title:** Discovery call with Anita Lee
- **Duration:** [NEEDED]
- **Description (shown in Cal.com):** A conversation about the business you're building and the right next step. Please don't share patient information or your own health information.
- **Location:** [NEEDED: Zoom / Google Meet / phone]

### Intake questions (no PHI)

| # | Question (label) | Type | Required | Options / help text |
|---|---|---|---|---|
| 1 | Your name | name | yes | (Cal.com default) |
| 2 | Email | email | yes | (Cal.com default) |
| 3 | Your role | select | yes | RN · NP · PA · MD or DO · Therapist or counselor · Other clinician · Not a clinician |
| 4 | What are you building? | select | yes | Private practice · Medspa · Wellness business · Aesthetics business · Not sure yet · Something else |
| 5 | Where are you right now? | select | yes | Exploring the idea · Planning · Setting up or opening · Open less than a year · Open and growing |
| 6 | Which state or country will the business be in? | short text | no | Help: "Helps Anita understand your context. She doesn't give legal advice." |
| 7 | When would you like to be open or make your next move? | select | no | Within 3 months · 3 to 6 months · 6 to 12 months · More than a year · Not sure |
| 8 | What would you most like help with? | long text | no | Help (shown above the field): "A sentence or two is plenty. Please don't include patient information or your own health information." |
| 9 | How did you hear about Anita? | select | no | Search · YouTube · Instagram · Facebook · A friend or colleague · An event · Other |
| 10 | Send me Anita's emails | checkbox (identifier `marketing-consent`) | no | "Send me Anita's emails about building a clinician-owned business. Unsubscribe anytime." |

Note for setup: answers stay in Cal.com and Anita's inbox. They are never sent to Mailchimp or GA4 (integrations.md section 1).

### Cal.com confirmation screen text
You're booked. A confirmation is on its way to your inbox. If something comes up, use the link in that email to reschedule.

### Reminder email (Cal.com workflow, 24 hours and 1 hour before)
Subject: Your call with Anita Lee is coming up
Body: Hi {ATTENDEE_FIRST_NAME}, a reminder that your discovery call with Anita is on {EVENT_DATE} at {EVENT_TIME} ({TIMEZONE}). Join here: {LOCATION}. Need a different time? {RESCHEDULE_LINK}
[NEEDED: developer to check the exact Cal.com variable names in the workflow editor]

## `/book/confirmed` (noindex, fallback redirect page)

**H1:** You're booked.
**Body:** Your confirmation and calendar invite are in your inbox. If you don't see them in a few minutes, check spam or promotions.
**While you wait:** Take the free self-check before the call. It gives Anita a head start, and you a clearer picture of where you are.
**Button:** Take the self-check
**Link:** Back to home
