# Welcome series: 5 emails (Mailchimp Customer Journey)

- **Trigger:** "Signs up to audience" (fires after double opt-in confirmation).
- **Exit:** contact gets `cust_challenge` (bought the challenge) → skip email 5's sales body and send the short "see you there" variant; or unsubscribes.
- **From:** Anita Lee · **Reply-to:** info@anitaleeconsulting.com [NEEDED: confirm]
- **Links:** `utm_source=mailchimp&utm_medium=email&utm_campaign=welcome-series&utm_content=email-N`
- **Voice:** first person, Anita signs. Short paragraphs. One main link per email.
- **Footer (Mailchimp required):** You're getting this because you signed up at anitaleeconsulting.com. *|UNSUB|* · *|UPDATE_PROFILE|* · [NEEDED: mailing address required by CAN-SPAM; a PO box works] [REVIEW: Anita/attorney]
- **Disclaimer line in every footer:** Business education, not legal, financial or clinical advice.

## Branching by quiz stage

Contacts with a `stage_*` tag get a stage paragraph in emails 2 and 5 (Mailchimp conditional merge blocks `*|IF:...|*` on tags, or a journey split after email 1 [NEEDED: developer/Anita to choose; conditional content on tags may need a segment-based split instead]). Contacts with no stage tag get the default paragraph.

| Tag | Email 2 nudge | Email 5 emphasis | Send-day change |
|---|---|---|---|
| none | Take the self-check | Challenge, with checklist as the alternative | none |
| `stage_exploring` | Read the Align section of the checklist | Challenge framed as "when you decide"; secondary CTA the checklist | none |
| `stage_planning` | Book the attorney meeting | Challenge as the next step | none |
| `stage_launching` | Run your numbers in the calculator | Challenge first, sooner | email 5 moves to day 7 |
| `stage_scaling` | Run this month's real numbers | Discovery call first, challenge second | none |

---

## Email 1 · Day 0 (immediately after confirmation)

**Subject:** Your checklist, and why I made it
**Preview:** You know how to care for patients. This is for the other part.

Hi *|FNAME|*,

Welcome. Here's your Clinician to CEO Startup Checklist:

**[Download the checklist]**

A little about why it exists. Three decades in healthcare taught me something valuable: clinical expertise is not a business strategy. You learned how to care for patients. But who taught you how to build a business?

That's what this checklist is for. It walks through the decisions, the setup steps, and the questions to bring to your attorney and your accountant, in the order you'll need them.

One tip: start with the Align section, even if you want to skip ahead. Some of the answers there change what you build.

Over the next week and a half I'll send you four more short emails. Each one has one thing you can do.

Anita

P.S. Reply and tell me what you're building: a practice, a medspa, a wellness business, or not sure yet. I read every reply. [NEEDED: Anita to confirm she reads replies personally; if not, change to "Replies come straight to my inbox."]

CTA: Download the checklist

---

## Email 2 · Day 2

**Subject:** Clinical expertise is not a business strategy
**Preview:** It's a strength. It just isn't the whole job.

Hi *|FNAME|*,

I want to be careful with this line, because it's easy to hear it wrong.

Clinical expertise is not a business strategy.

It doesn't mean your skill doesn't matter. Your skill is the reason anyone will walk through your door. It means the business needs things your clinical training never asked of you: a structure, a price for every service, a plan for the slow months, someone to call when a contract doesn't make sense.

You already know how to assess, prioritize and follow a plan. Those skills carry over. You're pointing them at something new.

[NEEDED: one short, true example from Anita's own experience, 2 to 3 sentences. Do not draft it for her.]

{stage paragraph}

Anita

**Stage paragraphs:**
- **Default (no tag):** If you're not sure where you are yet, take the 3-minute self-check. It shows your stage and the one area to work on next. **[Take the self-check]**
- **Exploring:** You told the self-check you're exploring. Good. This week, read just the Align section of your checklist. Don't do it, read it. **[Open the checklist]**
- **Planning:** You're planning. The most useful thing you can book this month is a meeting with a healthcare attorney in your state. The checklist has the questions to bring. **[Open the checklist]**
- **Launching:** You're launching. Put your prices and costs into the profit calculator and look at your break-even before you sign anything else. **[Run my numbers]**
- **Scaling:** You're already open. Put last month's real numbers into the profit calculator and compare the margin on each service. **[Run my numbers]**

CTA: per stage, above.

---

## Email 3 · Day 4

**Subject:** The question to ask before you spend a dollar
**Preview:** It isn't about marketing. It's about your state.

Hi *|FNAME|*,

Before you sign a lease or buy equipment, there's one question to answer first:

**What does my state allow, for my licence, for this kind of business?**

Who can own a practice or a medspa, whether you need a medical director or supervising physician, and what you can delegate all depend on your state and your licence. They're different from one state to the next, and they change.

I can't answer that question for you, and neither can anyone on the internet. A healthcare attorney in your state can. What I can do is help you walk in prepared, so the meeting is shorter and you leave with real answers.

The Align section of your checklist has the questions. Print them, take them, write the answers down.

**[Open the checklist]**

Anita

[REVIEW: Anita/attorney] Entire email. Confirm it states no rule and gives no state-specific direction.

CTA: Open the checklist

---

## Email 4 · Day 7

**Subject:** What's left at the end of the month?
**Preview:** A free calculator, and a few minutes with your numbers.

Hi *|FNAME|*,

Opening a medspa is one thing. Building one that thrives is another.

A lot of that difference sits in the numbers that are easy to skip: the product cost on each service, the provider pay, the insurance bill, the slow month.

I built a free calculator so you can see those numbers together. Put in your services, your prices and your monthly costs. It shows an estimate of what's left each month, your margin, and how many services it takes to cover your fixed costs.

It's an estimate, not a prediction, and your numbers aren't saved anywhere. But it's a lot clearer than a guess.

**[Run my numbers]**

If the answer surprises you, that's the point. Better on a screen than in your bank account.

Anita

[REVIEW: Anita/attorney] Calculator framing. [NEEDED: confirm "I built" is acceptable, or change to "We built".] [NEEDED: developer to confirm numbers aren't saved]

CTA: Run my numbers

---

## Email 5 · Day 10 (Day 7 for `stage_launching`)

**Subject:** 5 days. One decision to move forward.
**Preview:** Clinician to CEO starts [NEEDED: date]. Here's what it is.

Hi *|FNAME|*,

Over the last week and a half you've had the checklist, the questions for your attorney, and the calculator. If you've used even one of them, you're further along than you were.

Here's the next step, if you want it.

**Clinician to CEO: The 5-Day MedSpa Profit Plan Challenge** is five days focused on business structure, financial clarity, and the strategic decisions that turn clinical expertise into a sustainable business.

Over five days you'll identify what's keeping you stuck, clarify where you're going, cut the distractions, and start building the structure and systems your business needs.

- **Dates:** [NEEDED: dates and time zone]
- **General Admission:** $97
- **VIP:** $197, includes live Q&A with me

{stage paragraph}

**[Save my seat]**

You help patients. Now build legacy.

Anita

P.S. Not the right time? That's fine. Keep the checklist close, and reply if you have a question. I'd rather you move forward slowly than not at all.

**Stage paragraphs:**
- **Default / Planning:** If you've been gathering information for a while, this is where it turns into decisions.
- **Exploring:** If you're still deciding whether to own a business at all, the challenge can help you decide with clear eyes. And if it's too early, the checklist will keep. **[Open the checklist]**
- **Launching:** You're putting the pieces together now. Five focused days on structure and numbers, while changes are still easy to make.
- **Scaling:** You're already running a business. If you'd rather talk about it one to one, book a discovery call instead. **[Book a call]**

**Variant for `cust_challenge` (already registered):**
Subject: See you at Clinician to CEO
Body: You're already registered, so this one's short. Your challenge details are in your access email. If you can't find it, reply and I'll resend it. See you on Day 1. Anita

[NEEDED: dates; if the challenge is evergreen or between cohorts, swap the dates line for "Next dates: join the waitlist" and the CTA for "Tell me when it opens".]

CTA: Save my seat (Scaling: Book a call)
