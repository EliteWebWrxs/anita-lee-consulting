# Tools logic: MedSpa Profit Calculator and Readiness Quiz

Status: **working draft for approval.** Code: `lib/tools/medspa-calculator/` and `lib/tools/readiness-quiz/`. Logic only, no UI. Every item marked [NEEDED] needs a decision before launch. Regulatory context: `docs/research.md` section 8 (calculator is an estimate; quiz never says "ready" or "allowed").

---

## 1. MedSpa Profit Calculator

### 1.1 Inputs (typed by the owner)

| Field | Unit | Limit (sanity cap, not a benchmark) |
|---|---|---|
| Services (up to 30 rows): name, price, monthly volume, consumable/product cost per service | $, count, $ | price and cost up to $50,000; volume up to 5,000 per month, whole number |
| Provider pay: `none` (owner does the services), `hourly` (rate x hours per month) or `percent` (of service revenue) | $/hr, hours, % | rate up to $10,000; hours up to 744 (whole); percent 0 to 100 |
| Fixed monthly costs: rent, medical director fee, insurance, software, marketing, other, loan payment (optional, 0 if none) | $ | each up to $1,000,000 |
| Payment processing | % of revenue | 0 to 100 |

Validation (`validateCalculatorInput`, no zod):
- Accepts numbers or numeric strings (`"$1,250.50"`, `"2.9%"`). Blank, null or missing count as 0.
- Text, NaN, Infinity, booleans, objects: **error** (`invalid-number`). Wrong containers: `invalid-type`. Unknown pay model: `unknown-compensation-model`. More than 30 services: `too-many-services`. All errors are collected, not only the first.
- Negative values are **clamped to 0**; values over a cap are **clamped to the cap**; volumes and hours are **rounded** to whole numbers. Each change is returned in `adjustments` so the UI can tell the user.
- Missing or duplicate service ids get `service-N`; blank names become `Service N`; names are capped at 80 characters.
- Defaults: `EMPTY_FORM_VALUES` is one blank row and all zeros. No pre-filled numbers.

### 1.2 Math

All money is whole cents (integers); percents are basis points (2.9% = 290). Rounding happens only where a percent is applied (nearest cent, half up) and in break-even (round up). Large products use BigInt, so results are exact at every cap.

For each service *i* with price *p_i*, volume *v_i*, consumable cost *c_i*:

- Service revenue *R_i* = *p_i* x *v_i*
- Service consumables *C_i* = *c_i* x *v_i*
- Service gross profit = *R_i* - *C_i*; service gross margin % = (*R_i* - *C_i*) / *R_i* x 100

Totals:

- **Monthly revenue** R = sum of *R_i*
- **COGS** (products and consumables) C = sum of *C_i*
- **Gross profit** G = R - C; **gross margin %** = G / R x 100 (none when R = 0)
- **Provider cost** P:
  - none: P = 0
  - hourly: P = hourly rate x hours per month (does not change with volume)
  - percent: P = round(R x pay %) (provider % applies to gross service revenue, before product cost)
- **Payment processing** F = round(R x processing %)
- **Contribution margin** M = G - P - F
- **Fixed costs** X = rent + medical director fee + insurance + software + marketing + other + loan payment
- **Estimated monthly profit (loss)** = M - X
- **Profit margin %** = profit / R x 100 (none when R = 0). Display values are rounded to one decimal.

**Break-even volume** (services per month at the current mix of services):

- Total volume V = sum of *v_i*
- Variable costs VC = C + (P if percent pay) + F
- Costs to cover K = X + (P if hourly pay). Hourly pay is treated as fixed because scheduled hours do not shrink when bookings drop.
- Break-even services = ceil(K x V / (R - VC)); break-even revenue = break-even services x (R / V), rounded to the cent.
- Edge cases:
  - V = 0: `no-volume` (no mix to project from; no divide by zero).
  - K = 0: break-even is 0 services.
  - R - VC <= 0 (each service, on average, costs at least its price): `not-reachable`. More volume cannot cover fixed costs.

### 1.3 Analytics band (`calculator_complete.result_band`)

Based on profit margin = profit / revenue. Compared in integers, so exact edges are reliable. An edge value goes to the higher band.

| Band | Rule |
|---|---|
| `loss` | profit < 0 (including no revenue with costs) |
| `no-revenue` | revenue = 0 and profit = 0 (nothing entered) |
| `0-10` | 0% <= margin < 10% |
| `10-20` | 10% <= margin < 20% |
| `20-plus` | margin >= 20% |

Only the band goes to GA4. No typed numbers.

### 1.4 Output object

`calculateMedspaProfit` returns: `calculatorId: "medspa-profit-calculator"`, `isEstimate: true`, `disclaimer`, `currency: "USD"`, per-service results, every total above in cents, `fixedCostBreakdownCents`, `breakEven` (`computed` / `no-volume` / `not-reachable`), `resultBand`.

Disclaimer (draft): "[NEEDED: Anita/attorney review] This is an estimate based only on the numbers you entered. It is not financial, tax, accounting or legal advice, and it is not a prediction of what your business will earn. Actual results depend on many factors not included here. Talk to a qualified accountant before making financial decisions."

### 1.5 Example scenario

`EXAMPLE_SCENARIO` has `approved: false` and the label "Example scenario (made-up numbers for illustration, not industry averages)". The UI must not offer it until approved. The values are invented round numbers, not research:

| Item | Value |
|---|---|
| Neurotoxin treatment | $400, 60/month, $120 product |
| Dermal filler (1 syringe) | $700, 25/month, $250 product |
| Facial treatment | $150, 40/month, $20 product |
| Provider pay | 30% of service revenue |
| Fixed | rent $3,000; medical director $1,500; insurance $500; software $300; marketing $1,000; other $500; loan $0 |
| Processing | 3% |
| Result | revenue $47,500; COGS $14,250; provider $14,250; processing $1,425; fixed $6,800; profit $10,775 (22.7%, band `20-plus`); break-even 49 services |

Note: these numbers produce a healthy-looking margin. If Anita prefers an example that does not look like a promise, lower prices or raise costs. [NEEDED: Anita to supply or approve example values.]

---

## 2. "Are You Ready to Own a Practice?" quiz

WORKING DRAFT. The content writer refines wording in phase 2. Question and option ids are stable keys; changing wording is safe, changing ids is not.

### 2.1 Dimensions

| Key | Label |
|---|---|
| `clinical` | Clinical and licensing groundwork |
| `financial` | Financial readiness |
| `business` | Business skills |
| `support` | Mindset and support |
| `market` | Market clarity |

Each scored question feeds one dimension. Options score 0, 1, 2, 3 (options a, b, c, d). Two questions per dimension, so each dimension has a maximum of 6 and the total maximum is 30. A test fails if dimension maximums stop being equal.

### 2.2 Questions

| # | Id | Question | Options (points) | Dimension | Review flag |
|---|---|---|---|---|---|
| 1 | `status` | Which best describes where you are right now? | a) I'm curious about owning a practice or health business someday (caps stage at planning); b) I'm actively researching what it would take; c) I've decided to open one and I'm working on a plan or setup steps; d) I already own and run a practice or health business (sets stage to scaling) | none (stage rule only) | |
| 2 | `clinical-experience` | How much experience do you have delivering the services you'd want to offer? | I haven't started training in them yet (0); I'm training in them or newly practicing (1); I deliver them regularly in my current role (2); I deliver them regularly and also train or lead others (3) | clinical | clinical-scope |
| 3 | `state-rules` | Have you looked into what your state requires for the kind of business you want (for example ownership, supervision or medical director rules)? | Not yet (0); I know the rules vary by state, but I haven't looked yet (1); I've read up on it myself (2); I've reviewed it with a healthcare attorney or advisor (3) | clinical | **licensing** |
| 4 | `personal-runway` | If your business made little or no profit for the first several months, how would you cover your personal bills? | I haven't thought about it yet (0); I have a rough idea (1); I have savings or other income set aside, but no set number of months (2); I have a written plan for how many months I can cover (3) | financial | financial |
| 5 | `startup-costs` | How clear are your startup costs (space, equipment, insurance, software, supplies)? | I don't know yet (0); I have a rough guess (1); I've listed them and gathered some quotes (2); I have a full budget with quotes and a plan for funding it (3) | financial | financial |
| 6 | `pricing` | Have you worked out how you'd price your services and what each one costs you to deliver? | Not yet (0); I've looked at what others charge (1); I've set draft prices (2); I've set prices and know my cost and margin for each service (3) | business | |
| 7 | `business-basics` | How comfortable are you with business basics like bookkeeping, contracts, hiring and marketing? | Not comfortable yet (0); I know a little (1); Comfortable with some, and I know where I need help (2); I've handled most of these before, in a job or a business (3) | business | |
| 8 | `home-support` | How do the important people in your life feel about you starting a business? | I haven't talked with them about it yet (0); They have concerns (1); They're supportive (2); They're supportive and ready to help in practical ways (3) | support | |
| 9 | `advisors` | Who can you turn to for business advice? | No one yet (0); One or two informal contacts (1); A mentor or a peer group of owners (2); A mentor plus professional advisors, such as an accountant and an attorney (3) | support | |
| 10 | `ideal-client` | How clearly can you describe the clients you want to serve? | I haven't thought about it yet (0); I have a general idea (1); I can describe them and what they want (2); I can describe them and I've talked with people like them (3) | market | |
| 11 | `local-market` | Do you know what similar businesses near you offer and charge? | Not yet (0); I've looked at a few websites (1); I've compared several on services and prices (2); I've compared them and know how mine would be different (3) | market | |

Licensing note: question 3 asks only whether the person has *looked into* their state's rules and rewards checking with an attorney. It does not state any rule. Question 2 touches clinical scope only as experience. Both need review.

### 2.3 Stage and tag

Overall score = total points / 30, compared exactly in integers. Lower bounds are inclusive.

Rules, in order:
1. Status answer d (already owns): **scaling**, whatever the score.
2. Otherwise: score >= 70% (21+ points) **launching**; >= 40% (12 to 20) **planning**; below 40% (0 to 11) **exploring**.
3. Status answer a (just curious): launching is lowered to **planning**.

| Stage | Mailchimp tag | GA4 `result_stage` |
|---|---|---|
| Exploring | `stage_exploring` | `exploring` |
| Planning | `stage_planning` | `planning` |
| Launching | `stage_launching` | `launching` |
| Scaling | `stage_scaling` | `scaling` |

Tag names follow `docs/analytics-plan.md` (underscore), not the hyphenated form in the task brief.

### 2.4 Per-dimension results and ties

Each dimension returns label, points, max, whole-number percent and a level: **early** (< 40%), **building** (40% to < 70%), **strong** (>= 70%). With max 6: 0 to 2 early, 3 to 4 building, 5 to 6 strong.

- `focusArea`: the lowest-scoring dimension (the suggested next step). Ties go to the earlier dimension in the order clinical, financial, business, support, market.
- `strongest`: the highest-scoring dimension, ties the same way. `null` when every dimension scores the same (so the results page does not call one area "strongest" when all are equal).
- Stage has no ties: thresholds are exact and inclusive.

### 2.5 Validation

`scoreQuiz(raw)` validates first and returns `{ ok: false, errors }` with every problem: non-object input (`invalid-type`), unanswered question including null or "" (`missing-answer`), option id not in that question or non-string (`unknown-option`), extra keys (`unknown-question`). Every question must be answered.

Result also carries `quizId: "ready-quiz"` and the disclaimer: "[NEEDED: Anita/attorney review] This quiz is a self-reflection tool. It is not legal, financial, licensing or career advice, and it cannot tell you whether you may own or run a practice where you live. Rules differ by state and by license; check with a qualified healthcare attorney."

Privacy: quiz answers must not go to GA4 (analytics plan section 5). Only `result_stage`.

---

## 3. Items needing approval

1. Calculator disclaimer wording (Anita and attorney).
2. Example scenario values, and whether to offer an example at all (`EXAMPLE_SCENARIO.approved` stays false until then).
3. Calculator band edges (10%, 20%) and the margin-based bands. The analytics plan's example used annual profit bands (`0-50k`, `50k+`); margin bands are used here as briefed and reveal less about the user. Pick one.
4. Calculator assumptions: hourly pay treated as fixed in break-even; percent pay applied to gross service revenue (before product cost); processing applied to all revenue; break-even assumes the current service mix.
5. Input caps (30 services, $50,000 price, 5,000 volume, $1,000,000 per fixed cost). Raise if any real client exceeds them.
6. All 11 quiz questions, option wording and point order (content writer refines in phase 2). In particular whether "They have concerns" should outrank "I haven't talked with them yet" (question 8).
7. Questions 2 and 3: clinical-scope and licensing review.
8. Five dimensions and their labels, and equal weighting.
9. Stage thresholds (40%, 70%), the "owner = scaling" rule and the "curious = capped at planning" rule.
10. Level thresholds (40%, 70%) and the tie-break order (clinical, financial, business, support, market).
11. Stage names and Mailchimp tags (`stage_exploring`, `stage_planning`, `stage_launching`, `stage_scaling`).
12. Quiz disclaimer wording (Anita and attorney).
