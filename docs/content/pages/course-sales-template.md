# Course sales page template `/courses/[slug]`

One template for every course. Each slot maps to a Sanity field on the `course` document. Lesson content is out of scope; this page only sells and outlines. Every `[NEEDED]` must be filled by Anita per course; every `[REVIEW]` must be cleared before the course's `needsReview` flag can be turned off.

## SEO

- **Title pattern:** `{Course name}: Course for {audience} | Anita Lee` (drop the suffix if over ~60 characters)
- **Meta description pattern:** `{What it covers in one clause}. {Format}. For {audience}.` Example shape only: "Price your services, read your numbers and plan your first year. Self-paced video lessons. For nurses and NPs opening a medspa." [NEEDED: per course]
- Never in title or description: income figures, "certified", CE credit, "guaranteed".

---

## 1. Hero

- **Eyebrow:** Course · [NEEDED: audience, e.g. "For NPs and PAs"]
- **H1 (the promise):** [NEEDED: one sentence on what the buyer will be able to do or decide after the course. A capability, not an income result. Good shape: "Price every service you offer and know what each one earns you." Bad shape: "Build a six-figure medspa."]
- **Subhead:** [NEEDED: one sentence: who it's for and what's inside, e.g. "N video lessons and worksheets for clinicians who …"]
- **Price line:** [NEEDED: price display text, e.g. "$X one-time" or "N payments of $Y"]
- **Primary button:** Enroll now ($[price])
- **Secondary link:** See what's inside ↓
- **Image alt:** [NEEDED: describe the cover image]

## 2. The problem, in her words

- **H2:** [NEEDED: the one problem this course solves, in a short two-beat line, e.g. "You know your services. You don't know your numbers yet."]
- **Body:** [NEEDED: 2 to 3 short paragraphs. What the clinician is dealing with right now, said with respect. No fear framing.]

## 3. Who it's for / not for

**H2:** This course is for you if
- [NEEDED: stage, e.g. "You've decided to open and you're working on setup"]
- [NEEDED: role or business type]
- [NEEDED: what they already have, e.g. "You have draft prices but no cost per service"]

**H2:** It's not for you if
- [NEEDED: wrong stage, e.g. "You're still deciding whether to own a business at all. Start with the free self-check."]
- You need advice on what your state allows. That's a question for a healthcare attorney. [REVIEW: Anita/attorney]
- [NEEDED: anything else this course does not cover, e.g. clinical technique]

## 4. What you'll be able to do

**H2:** By the end, you'll be able to
- [NEEDED: outcome 1, written as a verb: "Set…", "Calculate…", "Write…", "Decide…"]
- [NEEDED: outcome 2]
- [NEEDED: outcome 3]

Rule: outcomes describe skills and decisions, never revenue, profit or client numbers. [REVIEW: Anita/attorney] for any outcome that touches money, ownership structure, contracts or licensing.

## 5. Outline

**H2:** What's inside

Rendered from the module and lesson titles in Sanity (titles and summaries only, never lesson bodies).

| Module | Name | Lessons |
|---|---|---|
| 1 | [NEEDED: module 1 name] | [NEEDED: lesson titles, from Sanity] |
| 2 | [NEEDED: module 2 name] | [NEEDED] |
| 3 | [NEEDED: module 3 name] | [NEEDED] |
| … | add rows as needed | |

**Format line under the outline:** [NEEDED: N modules · N lessons · about N hours of video · N downloadable worksheets]

**How you'll learn:**
- Short lessons you can watch or read on your phone.
- Your place is saved, so you can stop mid-lesson and resume later.
- Downloads open on any device.
- Access: [NEEDED: lifetime / N months / while enrolled] [REVIEW: Anita/attorney]

## 6. Your teacher

**H2:** Taught by Anita Lee
Anita Lee is a speaker, entrepreneur and author with three decades in healthcare. [NEEDED: one or two credentials relevant to this course]
Link: More about Anita →

## 7. Proof

Render only with real, consented testimonials from students of this course (`offer: "course"`, `courseSlug` match). Otherwise omit the section entirely. [NEEDED: testimonials with permission]

## 8. Price and enroll

**H2:** Enroll in [Course name]
- **Price:** [NEEDED: price display]
- **Payment options:** [NEEDED: one-time only, or payment plan terms]
- **Included:** [NEEDED: list, e.g. lessons, worksheets, access period]
- **Button:** Enroll now ($[price])
- **Under the button:** Secure checkout with Stripe. Your access email arrives as soon as payment clears.
- **Refund line:** [REVIEW: Anita/attorney] [NEEDED: refund terms in one sentence, e.g. "Full refund within N days of purchase if you've completed fewer than N lessons." Link to `/refund-policy`.]
- **Closed state (course not open):** Enrollment is closed right now. Get the free startup checklist and you'll hear when it opens. Button: **Tell me when it opens**

## 9. FAQ

**How long do I have access?**
[NEEDED] [REVIEW: Anita/attorney]

**Is there a payment plan?**
[NEEDED]

**What if it isn't right for me?**
[REVIEW: Anita/attorney] [NEEDED: refund terms]

**Does this course give CE credit?**
[NEEDED: default answer "No." unless an accredited provider has approved it]

**Will it tell me whether I can own a practice in my state?**
No. Rules differ by state and by licence. The course covers the business side; a healthcare attorney answers what your state allows. [REVIEW: Anita/attorney]

**I bought it with a different email. How do I get in?**
Your access email has a link to add the course to the account you already use. If you can't find it, email info@anitaleeconsulting.com.

**Can I watch on my phone?**
Yes. Lessons are built for phones first, and your place is saved.

**[NEEDED: 2 to 3 course-specific questions from Anita]**

## 10. Close

- **H2:** [NEEDED: closing two-beat line in Anita's voice]
- **Button:** Enroll now ($[price])
- **Secondary:** Questions? Book a discovery call

## Disclaimer (bottom, readable size)

[REVIEW: Anita/attorney] This course is business education. It is not legal, financial, tax, licensing or clinical advice, and it does not promise any income or business result. Rules on ownership, supervision and scope differ by state and by licence; talk to a qualified healthcare attorney and accountant before you act.
