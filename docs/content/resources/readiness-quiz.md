# "Are You Ready to Own a Practice?" self-check `/resources/practice-ownership-readiness-quiz`

Approved in full by the user on 2026-12-07: current questions, wording, scoring, thresholds, stage-to-arc mapping, results, disclaimer, styling and follow-up form. The alternative wording suggestions at the end remain unapplied; the current version is approved.

Logic: `docs/tools-logic.md` section 2 and `lib/tools/readiness-quiz/questions.ts`. Question ids, option ids, option order and points are unchanged below. Only wording changed. Wording changes I'd make that **would** affect scoring are listed separately at the end.

Rules: the result reports a **stage**, never "ready", "not ready" or "allowed". No state-specific answers.

## SEO

- **Title:** Practice Ownership Readiness Quiz: Free Self-Check for Clinicians
- **Meta description:** 11 questions for nurses, NPs, PAs, physicians and therapists thinking about owning a practice or medspa. See your stage and what to work on next.

---

## Landing (before question 1)

- **Back link:** ← All free resources
- **Eyebrow:** Free self-check · 11 questions · about 3 minutes
- **H1:** Are you ready to own a practice?
- **Subhead:** Nobody can answer that for you in 11 questions. What this can do is show where you are now, across five areas, and which one to work on next.
- **Five areas:** Clinical and licensing groundwork · Money · Business skills · Support · Your market
- **Button:** Start the self-check
- **Note:** No email needed to see your result. Share a summary with Anita only if you submit the optional follow-up form. Individual answers aren't emailed or saved.
- **Disclaimer link:** This is a self-reflection tool, not advice →

## Question screen chrome

- Progress: Question {n} of 11
- Back button: Back
- Options are buttons; selecting one moves to the next question.
- Last question button state: See my result
- Accessible group label: the question text

## Questions (wording only; order and points unchanged)

**1. `status`** Which sounds most like you right now?
- a) I'm curious about owning a practice or health business one day
- b) I'm actively looking into what it would take
- c) I've decided to open one, and I'm planning or setting it up
- d) I already own and run a practice or health business

**2. `clinical-experience`** How much hands-on experience do you have with the services you'd want to offer?  (clinical scope)
- a) I haven't started training in them yet (0)
- b) I'm training in them, or I'm new to providing them (1)
- c) I provide them regularly in my current role (2)
- d) I provide them regularly and also train or lead others (3)

**3. `state-rules`** Have you looked into what your state requires for the business you have in mind? For example: who can own it, supervision, or medical director rules.  (licensing)
- a) Not yet (0)
- b) I know the rules vary by state, but I haven't looked into mine (1)
- c) I've read up on it myself (2)
- d) I've gone over it with a healthcare attorney or advisor (3)

**4. `personal-runway`** If the business made little or no profit for the first several months, how would you pay your personal bills?  (financial)
- a) I haven't thought about it yet (0)
- b) I have a rough idea (1)
- c) I have savings or other income set aside, but I haven't counted the months (2)
- d) I have a written plan for how many months I can cover (3)

**5. `startup-costs`** How clear are you on your startup costs: space, equipment, insurance, software and supplies?  (financial)
- a) I don't know yet (0)
- b) I have a rough guess (1)
- c) I've listed them and gathered some quotes (2)
- d) I have a full budget with quotes and a plan to fund it (3)

**6. `pricing`** Have you worked out what you'd charge for each service, and what each one costs you to deliver?
- a) Not yet (0)
- b) I've looked at what others charge (1)
- c) I've set draft prices (2)
- d) I've set prices, and I know my cost and margin on each service (3)

**7. `business-basics`** How comfortable are you with the business basics: bookkeeping, contracts, hiring and marketing?
- a) Not comfortable yet (0)
- b) I know a little (1)
- c) Comfortable with some, and I know where I'll need help (2)
- d) I've handled most of these before, in a job or a business (3)

**8. `home-support`** How do the people closest to you feel about you starting a business?
- a) I haven't talked with them about it yet (0)
- b) They have concerns (1)
- c) They're supportive (2)
- d) They're supportive and ready to help in practical ways (3)

**9. `advisors`** Who can you turn to for business advice?
- a) No one yet (0)
- b) One or two people, informally (1)
- c) A mentor or a peer group of owners (2)
- d) A mentor, plus professional advisors like an accountant and an attorney (3)

**10. `ideal-client`** How clearly can you describe the clients you want to serve?
- a) I haven't thought about it yet (0)
- b) I have a general idea (1)
- c) I can describe them and what they want (2)
- d) I can describe them, and I've talked with people like them (3)

**11. `local-market`** Do you know what similar businesses near you offer and charge?
- a) Not yet (0)
- b) I've looked at a few websites (1)
- c) I've compared several on services and prices (2)
- d) I've compared them, and I know how mine would be different (3)

## Dimension display labels

Code labels stay; these are the on-screen versions.

| Key | Code label | Display label |
|---|---|---|
| `clinical` | Clinical and licensing groundwork | Clinical and licensing groundwork |
| `financial` | Financial readiness | Money |
| `business` | Business skills | Business skills |
| `support` | Mindset and support | Support |
| `market` | Market clarity | Your market |

Level labels on each bar: **early** → "Early days" · **building** → "Building" · **strong** → "Solid"

("Solid" instead of "Strong" so no bar reads like a green light.)

---

## Result page

**Layout order:** stage name and arc → what it means → your focus area → your strongest area → 3 next steps → email capture → next offer → disclaimer.

**Shared heading:** Where you are today
**Arc caption:** You're on the **{Align / Build / Create}** part of the circle.

### Stage: Exploring (`stage_exploring`)

**H1:** You're exploring.
**What it means:** You're asking good questions, and you're early. That's the right time to ask them. Most of the groundwork is still ahead, and none of it has cost you anything yet.
**Next steps:**
1. Write one sentence on why you want to own a business. Keep it where you'll see it.
2. Find your licensing board's website and read what it says about the services you'd want to offer.
3. Get the startup checklist and read the Align section. Don't try to do it all; just see what's ahead.
**Primary button:** Get the startup checklist
**Secondary:** Read the blog → (hide until posts exist)

### Stage: Planning (`stage_planning`)

**H1:** You're planning.
**What it means:** You've moved past "someday." You've started on some of the groundwork, and other parts are still open. This is where order matters: some answers change what you build.
**Next steps:**
1. Book a meeting with a healthcare attorney in your state. Bring your questions about ownership and supervision.
2. List your startup costs and work out how many months of personal bills you can cover.
3. Work through the startup checklist, starting with your focus area below.
**Primary button:** Get the startup checklist
**Secondary:** See the Clinician to CEO challenge →

### Stage: Launching (`stage_launching`)

**H1:** You're launching.
**What it means:** A lot of your groundwork is in place. The work now is putting it together into a business that holds up: structure, numbers and decisions you can stand behind.
**Next steps:**
1. Run your prices and costs through the profit calculator and look at your break-even.
2. Take your focus area below to your advisors before you sign anything big.
3. Join the 5-day challenge to work through structure, financial clarity and your next decisions with Anita.
**Primary button:** See the Clinician to CEO challenge
**Secondary:** Run my numbers →

### Stage: Scaling (`stage_scaling`)

**H1:** You're scaling.
**What it means:** You already own and run a business. The questions now are about what's working, what's costing you, and what to build next.
**Next steps:**
1. Put this month's real numbers into the profit calculator and compare each service's margin.
2. Look at your focus area below. In an open business, your lowest area is a good place to look for where time and money are going.
3. Book a call with Anita to talk through what you want to build next.
**Primary button:** Book a discovery call
**Secondary:** Run my numbers →

Edge: someone who chose status **a** (curious) but scored 70%+ is capped at Planning. Add this line under the Planning H1 for them only: "Your answers show a lot of groundwork. Since you said you're still curious, we've kept you at Planning. When you decide, you'll know where to start."

### Your focus area (lowest dimension, `focusArea`)

**Heading:** Your focus area: {display label}
**Ties:** if more than one area is lowest, show the first in the order clinical, financial, business, support, market, with the line: "{Area} is tied with {other areas}. Start with any of them."

**Clinical and licensing groundwork**
Before money and marketing, know what your state and your licence allow for the business you have in mind. That answer can change your structure, your services and who you need on your team.
One step: write down three questions about ownership, supervision and the services you plan to offer, and take them to a healthcare attorney in your state.
Link: The startup checklist has the questions → (Align, section 2)

**Money**
Money questions are easier to face early, while they're still on paper. Knowing your startup costs and your personal runway won't make the numbers bigger, but it will make them clear.
One step: list your startup costs, then work out how many months of personal bills you could cover with no income from the business. Talk it through with an accountant.
Link: Run your numbers → (calculator)

**Business skills**
You're skilled at your clinical work. Pricing, bookkeeping, contracts and hiring are learnable skills too, and you don't need to master all of them before you open.
One step: pick the one you're least sure about and find someone who does it well: an accountant, a mentor, a course.
Link: See the challenge →

**Support**
As an owner, the final decision is yours. The people at home and the advisors around you are who you lean on when the months get hard.
One step: have one honest conversation this week, with the people at home or with an owner a few years ahead of you.
Link: Book a call with Anita →

**Your market**
A business needs clients who want what you offer, at a price that works. Knowing who they are and what else they can choose from is what lets you stand out.
One step: talk to three people who are the clients you want to serve. Ask what they look for and what they've paid before.
Link: Get the startup checklist → (Create, section 10)

### Your strongest area (`strongest`)

- **Heading:** Your strongest area: {display label}
- **Line:** Build on it. It's the part of this you can lean on while you work on the rest.
- **When `strongest` is null (all equal):** Your five areas came out even. That's useful too: it means no single area is holding the others back. Start with the next steps above.

### Your five areas (bar list)

- Heading: All five areas
- Row: {display label} · {level label} (bar is `aria-hidden`; text carries the meaning)

### Email capture

- **Heading:** Talk about your next steps with Anita
- **Body:** Share your stage, overall score and suggested focus with Anita, and sign up for emails about building your business.
- **Button:** Share my results with Anita
- `form_location: quiz_result`; adds `stage_<stage>` in Mailchimp.
- Anita receives the contact details, stage, overall score and suggested focus by email. Individual answers aren't emailed. Mailchimp receives contact details and tags, without the score or focus.
- **Success:** Your results have been shared with Anita. Check your inbox to confirm your email subscription.

### Retake

- **Link:** Retake the self-check
- **Confirm:** Start over? Your current result will be cleared.

### Disclaimer (on the landing and the result, readable size)

 This self-check is for reflection. It isn't legal, financial, licensing or career advice, and it can't tell you whether you may own or run a practice where you live. Rules differ by state and by licence. Check with a qualified healthcare attorney before you decide.

---

## Wording changes that would affect scoring (not applied)

Historical suggestions, not applied. The user approved the current wording and scoring on 2026-12-07.

1. **Q8 `home-support` order.** "They have concerns" (1) scores above "I haven't talked with them yet" (0). Having the conversation is progress, so the order is defensible, but some people will read it as being rewarded for a family that disagrees. Options: score both 0; or reword b) to "We've talked, and they have questions" (same score, softer). Rewording changes how people self-select, so it counts here.
2. **Q2 `clinical-experience` belongs to "Clinical and licensing groundwork".** It measures hands-on skill, which isn't business readiness and may depend on scope rules. An NP planning a wellness practice outside their current specialty scores low for reasons the business can solve with hiring. Consider rewording to "How familiar are you with the services you'd want your business to offer, whether you'd provide them or hire for them?" That changes what the options mean.
3. **Q11 `local-market` "near you".** Telehealth and online wellness businesses don't have a local market. Suggest "similar businesses near you, or online if you'll work remotely". Small change, but it lets remote planners score higher.
4. **Owners (status d) answer future-tense questions.** Q4, Q5 and Q6 read as pre-launch. Stage is fixed at Scaling for owners, but these questions still decide their focus area. Suggest owner variants, e.g. Q5 "How clear are your monthly costs?" Needs a separate option set per audience, so it changes scoring logic.
5. **Q9 `advisors`.** "A mentor or a peer group" (2) and "mentor plus professional advisors" (3) put an attorney and accountant at the top, which matches the regulatory advice elsewhere on the site. No change suggested; noted so it's a deliberate choice.
6. **Quiz name.** "Are You Ready to Own a Practice?" is Anita's title. The result never says "ready", but the title invites the question. Alternative: "Where Are You on the Path to Owning a Practice?" Changes nothing in scoring, but affects the SEO title; listed for her decision.
