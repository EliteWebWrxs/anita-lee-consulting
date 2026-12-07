# MedSpa Profit Calculator `/resources/medspa-profit-calculator`

No-nav landing page with the tool. Logic: `docs/tools-logic.md` section 1. Every result is labelled **Estimate** next to the number, not only in a footnote.

## SEO

- **Title:** MedSpa Profit Calculator: Free Estimate for Clinician Owners
- **Meta description:** Free medspa profit calculator. Enter your services, prices and costs to estimate monthly profit, margin and break-even. Estimates only; not financial advice.

---

## Page top

- **Back link:** ← All free resources
- **Eyebrow:** Free tool · Estimates only
- **H1:** MedSpa Profit Calculator
- **Subhead:** Put in your services, prices and monthly costs. See an estimate of what's left each month, your margin, and how many services it takes to cover your fixed costs.
- **Privacy line:** Your numbers aren't saved or sent anywhere. [NEEDED: developer to confirm before publishing]
- **Disclaimer chip next to H1:** Estimate, not advice → (opens the disclaimer)

**How to use it**
1. Add each service you offer or plan to offer.
2. Choose how providers are paid.
3. Add your monthly fixed costs.
4. Press **Calculate**. Change any number and calculate again.

Use your real numbers or honest guesses. Leave anything you don't know at 0 and come back to it.

## Inputs

### Section 1: Services

- **Section heading:** Your services
- **Help:** One row per service. Up to 30.
- **Row labels:**
  - Service name · placeholder: e.g. "Neurotoxin, per area" (placeholder text only, never a pre-filled value)
  - Price · help: What the client pays for one service. · unit: $
  - Services per month · help: How many you deliver, or expect to, in a month.
  - Product and supply cost · help: What one service costs you in product and consumables. · unit: $
- **Row result (shown after calculating):** Revenue {$} · Gross profit {$} · Margin {%}
- **Add row button:** Add a service
- **Remove row button:** Remove (accessible name: Remove {service name})
- **Limit reached:** You've added 30 services, the most this calculator handles.

### Section 2: Provider pay

- **Heading:** How are providers paid?
- **Options:**
  - I do the services myself (no provider pay)
  - Hourly
  - Percentage of service revenue
- **Hourly fields:** Hourly rate ($) · Hours per month
  - Help: Scheduled hours, whether or not every hour is booked.
- **Percent field:** Percentage of service revenue (%)
  - Help: Applied to the service price, before product cost.

### Section 3: Monthly fixed costs

- **Heading:** Monthly fixed costs
- **Help:** Costs you pay every month no matter how busy you are.
- Rent · Medical director fee · Insurance · Software · Marketing · Other · Loan payment (optional)
- Medical director help: If your arrangement includes one. Leave at 0 if not. [REVIEW: Anita/attorney]

### Section 4: Payment processing

- **Label:** Card processing fee (%)
- **Help:** The percentage your payment processor takes from each sale. Check your processor's statement.

**Calculate button:** Calculate my estimate
**Reset button:** Clear all
**Reset confirm:** Clear every number? This can't be undone.

## Input messages (from validation)

| Code / adjustment | Message |
|---|---|
| `invalid-number` | Enter a number, like 250 or 2.9. |
| Negative clamped to 0 | We changed a negative number to 0. |
| Over cap, clamped | That's higher than this calculator handles, so we used {cap}. |
| Volume or hours rounded | We rounded {field} to a whole number: {value}. |
| `too-many-services` | This calculator handles up to 30 services. |
| `unknown-compensation-model` | Choose how providers are paid. |
| Blank name | Unnamed services show as "Service 1", "Service 2" and so on. |

## Results

**Heading:** Your estimate
**Label next to every number:** Estimate

| Line | Label | Help (expandable "What's this?") |
|---|---|---|
| Monthly revenue | Revenue | Price × services per month, added up. |
| COGS | Product and supply costs | What you spend on product and consumables for those services. |
| Gross profit | Gross profit · {margin}% margin | Revenue minus product and supply costs. |
| Provider cost | Provider pay | From the pay model you chose. |
| Processing | Card processing | Revenue × your processing fee. |
| Contribution margin | Left after variable costs | Gross profit minus provider pay and processing. This is what pays your fixed costs. |
| Fixed costs | Fixed costs | Your monthly fixed costs, added up. |
| **Profit** | **Estimated monthly profit** (or **Estimated monthly loss**) | What's left after everything above. |
| Profit margin | Profit margin | Profit as a share of revenue. |
| Break-even | Break-even | See break-even messages below. |

**Fixed cost breakdown toggle:** See fixed costs by line

### Band explanations

Shown under the profit number. Plain, not alarming, no red for losses. These describe the math only; they are not benchmarks and do not compare the user to any industry average.

**`no-revenue`** (nothing entered)
**Add a service to see an estimate.** Put in at least one service with a price and a monthly volume.

**`loss`** (profit below 0)
**On these numbers, the month ends in a loss of {amount}.**
That's useful to know now, before it's real. Look at the three things that move this most: your prices, how many services you deliver, and your fixed costs. Try changing one at a time and calculate again to see which one matters most for you.

**`0-10`** (margin 0% to under 10%)
**On these numbers, about {margin}% of revenue is left as profit.**
There's not much room here. A slow month, a price increase from a supplier or one unexpected bill could turn it into a loss. Check your cost per service and your fixed costs first; small changes there show up fast.

**`10-20`** (margin 10% to under 20%)
**On these numbers, about {margin}% of revenue is left as profit.**
There's some room, and it depends on your volume holding steady. Look at your break-even below to see how far bookings could drop before the month turns to a loss.

**`20-plus`** (margin 20% or more)
**On these numbers, about {margin}% of revenue is left as profit.**
Before you rely on that, check the inputs that are easy to underestimate: product cost per service, provider pay, insurance, and the months when bookings are slower. An estimate is only as good as the numbers in it.

[NEEDED: Anita to approve band edges (10%, 20%) and these explanations. REVIEW: Anita/attorney: confirm none of these read as financial advice.]

### Break-even messages

| State | Message |
|---|---|
| `computed` | **Break-even: about {n} services a month** (about {$} in revenue) at your current mix of services. Below that, the month is a loss. |
| `computed`, already above | You're estimated at {current} services a month, {difference} above break-even. |
| `computed`, below | You're estimated at {current} services a month, {difference} short of break-even. |
| K = 0 | No fixed costs entered, so there's no break-even point to reach. |
| `no-volume` | Add how many services you deliver each month to see your break-even. |
| `not-reachable` | **Break-even can't be reached on these numbers.** On average, each service costs as much as or more than its price once product, provider pay and processing are counted. More volume won't fix that; look at prices and cost per service. |

### How this is calculated (expandable)

- Revenue is price × services per month for each service, added up.
- Provider pay by percentage is taken from service revenue before product costs.
- Hourly provider pay is treated as fixed, because scheduled hours don't shrink when bookings drop.
- Card processing is applied to all revenue.
- Break-even assumes your current mix of services stays the same.
- The calculator doesn't include taxes, owner pay, loan principal beyond the payment you entered, one-time startup costs, or seasonal changes.

[REVIEW: Anita/attorney] Assumptions list. [NEEDED: Anita to approve the assumptions (tools-logic 3, item 4)]

### Disclaimer (under results, readable size)

[REVIEW: Anita/attorney] **This is an estimate.** It's based only on the numbers you entered and a few simple assumptions. It isn't financial, tax, accounting or legal advice, and it isn't a prediction of what your business will earn. Real results depend on many things this calculator doesn't include. Talk to a qualified accountant before you make financial decisions.

### Example scenario

Hidden until `EXAMPLE_SCENARIO.approved` is true. If shown:
- **Button:** Fill in an example
- **Label above filled fields:** Example scenario: made-up numbers for illustration, not industry averages.
[NEEDED: Anita to approve example values, or decide not to offer one]

## After results

**Email capture**
- **Heading:** Want the worksheet and a guide to reading your numbers?
- **Body:** We'll email you a short guide plus the startup checklist. Your numbers stay here; they aren't sent.
- **Button:** Email me the guide
- `form_location: calculator_result`
- [NEEDED: the "guide to reading your numbers" doesn't exist yet. Either write it as a Mailchimp email (not lesson content) or change the offer to the checklist only.]

**Next step**
- **H2:** Numbers are the start, not the plan.
- **Body:** The Clinician to CEO challenge spends five days on business structure, financial clarity and the decisions behind them.
- **Button:** See the challenge
- **Secondary:** Or book a call to talk through your numbers

## Who made this

Built for clinicians by Anita Lee Consulting. Anita Lee has three decades in healthcare and helps clinicians start, structure and scale their own businesses.
