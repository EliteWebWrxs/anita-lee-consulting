import type { FixedCostKey, ResultBand } from "@/lib/tools/medspa-calculator";

/** Copy: docs/content/resources/medspa-profit-calculator.md (verbatim). */
export const CALCULATOR = {
  seo: {
    title: "MedSpa Profit Calculator: Free Estimate for Clinician Owners",
    description:
      "Free medspa profit calculator. Enter your services, prices and costs to estimate monthly profit, margin and break-even. Estimates only; not financial advice.",
  },
  eyebrow: "Free tool · Estimates only",
  heading: "MedSpa Profit Calculator",
  subhead:
    "Put in your services, prices and monthly costs. See an estimate of what's left each month, your margin, and how many services it takes to cover your fixed costs.",
  privacy: "Your numbers are used to calculate your estimate. A summary is emailed to Anita only if you submit the optional follow-up form below.",
  disclaimerChip: "Estimate, not advice →",
  howTo: [
    "Add each service you offer or plan to offer.",
    "Choose how providers are paid.",
    "Add your monthly fixed costs.",
    "Press Calculate. Change any number and calculate again.",
  ],
  howToNote: "Use your real numbers or honest guesses. Leave anything you don't know at 0 and come back to it.",
  services: {
    heading: "Your services",
    help: "One row per service. Up to 30.",
    name: "Service name",
    namePlaceholder: "e.g. Neurotoxin, per area",
    price: "Price",
    priceHelp: "What the client pays for one service.",
    volume: "Services per month",
    volumeHelp: "How many you deliver, or expect to, in a month.",
    cost: "Product and supply cost",
    costHelp: "What one service costs you in product and consumables.",
    rowResult: (revenue: string, gross: string, margin: string) => `Revenue ${revenue} · Gross profit ${gross} · Margin ${margin}`,
    add: "Add a service",
    remove: "Remove",
    removeLabel: (name: string) => `Remove ${name}`,
    limit: "You've added 30 services, the most this calculator handles.",
  },
  provider: {
    heading: "How are providers paid?",
    none: "I do the services myself (no provider pay)",
    hourly: "Hourly",
    percent: "Percentage of service revenue",
    hourlyRate: "Hourly rate ($)",
    hours: "Hours per month",
    hoursHelp: "Scheduled hours, whether or not every hour is booked.",
    percentField: "Percentage of service revenue (%)",
    percentHelp: "Applied to the service price, before product cost.",
  },
  fixed: {
    heading: "Monthly fixed costs",
    help: "Costs you pay every month no matter how busy you are.",
    labels: {
      rent: "Rent",
      medicalDirectorFee: "Medical director fee",
      insurance: "Insurance",
      software: "Software",
      marketing: "Marketing",
      other: "Other",
      loanPayment: "Loan payment (optional)",
    } satisfies Record<FixedCostKey, string>,
    medicalDirectorHelp: "If your arrangement includes one. Leave at 0 if not.",
  },
  processing: {
    heading: "Payment processing",
    label: "Card processing fee (%)",
    help: "The percentage your payment processor takes from each sale. Check your processor's statement.",
  },
  calculate: "Calculate my estimate",
  /** Design-spec 4.14 pending state. */
  calculating: "Calculating…",
  reset: "Clear all",
  resetConfirm: "Clear every number? This can't be undone.",
  messages: {
    invalidNumber: "Enter a number, like 250 or 2.9.",
    negative: "We changed a negative number to 0.",
    overCap: (cap: string) => `That's higher than this calculator handles, so we used ${cap}.`,
    rounded: (field: string, value: string) => `We rounded ${field} to a whole number: ${value}.`,
    tooMany: "This calculator handles up to 30 services.",
    model: "Choose how providers are paid.",
  },
  result: {
    heading: "Your estimate",
    estimate: "Estimate",
    /** Design-spec 4.14 empty state; not in the content file. */
    idle: "Enter your numbers and press Calculate my estimate.",
    revenue: "Revenue",
    cogs: "Product and supply costs",
    gross: (margin: string) => `Gross profit · ${margin} margin`,
    provider: "Provider pay",
    processing: "Card processing",
    contribution: "Left after variable costs",
    fixed: "Fixed costs",
    profit: "Estimated monthly profit",
    loss: "Estimated monthly loss",
    margin: "Profit margin",
    breakEven: "Break-even",
    fixedToggle: "See fixed costs by line",
    costsExceed: "Costs exceed revenue",
    /** Design-spec 4.14 table region label. */
    byService: "By service",
    byServiceRegion: "By service table",
    service: "Service",
  },
  bands: {
    "no-revenue": { lead: "Add a service to see an estimate.", body: "Put in at least one service with a price and a monthly volume." },
    loss: {
      lead: "On these numbers, the month ends in a loss of {amount}.",
      body: "That's useful to know now, before it's real. Look at the three things that move this most: your prices, how many services you deliver, and your fixed costs. Try changing one at a time and calculate again to see which one matters most for you.",
    },
    "0-10": {
      lead: "On these numbers, about {margin}% of revenue is left as profit.",
      body: "There's not much room here. A slow month, a price increase from a supplier or one unexpected bill could turn it into a loss. Check your cost per service and your fixed costs first; small changes there show up fast.",
    },
    "10-20": {
      lead: "On these numbers, about {margin}% of revenue is left as profit.",
      body: "There's some room, and it depends on your volume holding steady. Look at your break-even below to see how far bookings could drop before the month turns to a loss.",
    },
    "20-plus": {
      lead: "On these numbers, about {margin}% of revenue is left as profit.",
      body: "Before you rely on that, check the inputs that are easy to underestimate: product cost per service, provider pay, insurance, and the months when bookings are slower. An estimate is only as good as the numbers in it.",
    },
  } satisfies Record<ResultBand, { lead: string; body: string }>,
  breakEven: {
    computed: (n: string, revenue: string) => ({ lead: `Break-even: about ${n} services a month`, tail: ` (about ${revenue} in revenue) at your current mix of services. Below that, the month is a loss.` }),
    above: (current: string, diff: string) => `You're estimated at ${current} services a month, ${diff} above break-even.`,
    below: (current: string, diff: string) => `You're estimated at ${current} services a month, ${diff} short of break-even.`,
    noFixed: "No fixed costs entered, so there's no break-even point to reach.",
    noVolume: "Add how many services you deliver each month to see your break-even.",
    notReachableLead: "Break-even can't be reached on these numbers.",
    notReachable:
      "On average, each service costs as much as or more than its price once product, provider pay and processing are counted. More volume won't fix that; look at prices and cost per service.",
  },
  how: {
    heading: "How this is calculated",
    items: [
      "Revenue is price × services per month for each service, added up.",
      "Provider pay by percentage is taken from service revenue before product costs.",
      "Hourly provider pay is treated as fixed, because scheduled hours don't shrink when bookings drop.",
      "Card processing is applied to all revenue.",
      "Break-even assumes your current mix of services stays the same.",
      "The calculator doesn't include taxes, owner pay, loan principal beyond the payment you entered, one-time startup costs, or seasonal changes.",
    ],
  },
  disclaimer: {
    lead: "This is an estimate.",
    body: "It's based only on the numbers you entered and a few simple assumptions. It isn't financial, tax, accounting or legal advice, and it isn't a prediction of what your business will earn. Real results depend on many things this calculator doesn't include. Talk to a qualified accountant before you make financial decisions.",
  },
  capture: {
    heading: "Talk through your numbers with Anita",
    body: "Share your estimate with Anita and sign up for emails about building your business.",
    button: "Share my results with Anita",
  },
  next: {
    heading: "Numbers are the start, not the plan.",
    body: "The Clinician to CEO challenge spends five days on business structure, financial clarity and the decisions behind them.",
    primary: { label: "See the challenge", href: "/clinician-to-ceo" },
    secondary: { label: "Or book a call to talk through your numbers", href: "/book" },
  },
  madeBy:
    "Built for clinicians by Anita Lee Consulting. Anita Lee has three decades in healthcare and helps clinicians start, structure and scale their own businesses.",
} as const;
