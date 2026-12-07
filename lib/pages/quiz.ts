import type { Dimension, DimensionLevel, Stage } from "@/lib/tools/readiness-quiz";

/** Copy: docs/content/resources/readiness-quiz.md (verbatim). */
export const QUIZ = {
  seo: {
    title: "Practice Ownership Readiness Quiz: Free Self-Check for Clinicians",
    description:
      "11 questions for nurses, NPs, PAs, physicians and therapists thinking about owning a practice or medspa. See your stage and what to work on next.",
  },
  eyebrow: "Free self-check · 11 questions · about 3 minutes",
  heading: "Are you ready to own a practice?",
  subhead:
    "Nobody can answer that for you in 11 questions. What this can do is show where you are now, across five areas, and which one to work on next.",
  areas: ["Clinical and licensing groundwork", "Money", "Business skills", "Support", "Your market"],
  start: "Start the self-check",
  note: "No email needed to see your result. Your answers aren't stored or sent anywhere. [NEEDED: developer to confirm]",
  disclaimerLink: "This is a self-reflection tool, not advice →",
  progress: (n: number, total: number) => `Question ${n} of ${total}`,
  back: "Back",
  seeResult: "See my result",
  /** Next remains available for keyboard selection and revisiting saved answers. */
  next: "Next",
  /** Design-spec 4.15 error and pending strings. */
  chooseOne: "Choose one answer to continue",
  scoring: "Scoring…",
  dimensionLabels: {
    clinical: "Clinical and licensing groundwork",
    financial: "Money",
    business: "Business skills",
    support: "Support",
    market: "Your market",
  } satisfies Record<Dimension, string>,
  levelLabels: { early: "Early days", building: "Building", strong: "Solid" } satisfies Record<DimensionLevel, string>,
  result: {
    shared: "Where you are today",
    arcCaption: (arc: string) => ({ lead: "You're on the ", arc, tail: " part of the circle." }),
    arcNeeded: "[NEEDED: Anita to confirm stage-to-arc mapping: Exploring and Planning on Align, Launching on Build, Scaling on Create]",
    /** Design-spec 4.15 eyebrow above the stage name. */
    eyebrow: "Your stage",
    nextSteps: "Next steps",
    focusHeading: (label: string) => `Your focus area: ${label}`,
    tie: (area: string, others: string) => `${area} is tied with ${others}. Start with any of them.`,
    strongestHeading: (label: string) => `Your strongest area: ${label}`,
    strongestLine: "Build on it. It's the part of this you can lean on while you work on the rest.",
    allEven:
      "Your five areas came out even. That's useful too: it means no single area is holding the others back. Start with the next steps above.",
    allAreas: "All five areas",
    /** Design-spec 4.15 label on the focus row. */
    suggested: "Suggested next focus",
    cappedNote:
      "Your answers show a lot of groundwork. Since you said you're still curious, we've kept you at Planning. When you decide, you'll know where to start.",
    retake: "Retake the self-check",
    retakeConfirm: "Start over? Your current result will be cleared.",
  },
  stages: {
    exploring: {
      arc: "Align",
      heading: "You're exploring.",
      meaning:
        "You're asking good questions, and you're early. That's the right time to ask them. Most of the groundwork is still ahead, and none of it has cost you anything yet.",
      steps: [
        "Write one sentence on why you want to own a business. Keep it where you'll see it.",
        "Find your licensing board's website and read what it says about the services you'd want to offer.",
        "Get the startup checklist and read the Align section. Don't try to do it all; just see what's ahead.",
      ],
      primary: { label: "Get the startup checklist", href: "/resources/clinician-to-ceo-startup-checklist" },
      /** "Read the blog →" is hidden until posts exist. */
      secondary: null,
    },
    planning: {
      arc: "Align",
      heading: "You're planning.",
      meaning:
        "You've moved past \"someday.\" You've started on some of the groundwork, and other parts are still open. This is where order matters: some answers change what you build.",
      steps: [
        "Book a meeting with a healthcare attorney in your state. Bring your questions about ownership and supervision.",
        "List your startup costs and work out how many months of personal bills you can cover.",
        "Work through the startup checklist, starting with your focus area below.",
      ],
      primary: { label: "Get the startup checklist", href: "/resources/clinician-to-ceo-startup-checklist" },
      secondary: { label: "See the Clinician to CEO challenge", href: "/clinician-to-ceo" },
    },
    launching: {
      arc: "Build",
      heading: "You're launching.",
      meaning:
        "A lot of your groundwork is in place. The work now is putting it together into a business that holds up: structure, numbers and decisions you can stand behind.",
      steps: [
        "Run your prices and costs through the profit calculator and look at your break-even.",
        "Take your focus area below to your advisors before you sign anything big.",
        "Join the 5-day challenge to work through structure, financial clarity and your next decisions with Anita.",
      ],
      primary: { label: "See the Clinician to CEO challenge", href: "/clinician-to-ceo" },
      secondary: { label: "Run my numbers", href: "/resources/medspa-profit-calculator" },
    },
    scaling: {
      arc: "Create",
      heading: "You're scaling.",
      meaning:
        "You already own and run a business. The questions now are about what's working, what's costing you, and what to build next.",
      steps: [
        "Put this month's real numbers into the profit calculator and compare each service's margin.",
        "Look at your focus area below. In an open business, your lowest area is a good place to look for where time and money are going.",
        "Book a call with Anita to talk through what you want to build next.",
      ],
      primary: { label: "Book a discovery call", href: "/book" },
      secondary: { label: "Run my numbers", href: "/resources/medspa-profit-calculator" },
    },
  } satisfies Record<Stage, { arc: string; heading: string; meaning: string; steps: string[]; primary: { label: string; href: string }; secondary: { label: string; href: string } | null }>,
  focus: {
    clinical: {
      review: true,
      body: "Before money and marketing, know what your state and your licence allow for the business you have in mind. That answer can change your structure, your services and who you need on your team.",
      step: "One step: write down three questions about ownership, supervision and the services you plan to offer, and take them to a healthcare attorney in your state.",
      link: { label: "The startup checklist has the questions", href: "/resources/clinician-to-ceo-startup-checklist" },
    },
    financial: {
      review: true,
      body: "Money questions are easier to face early, while they're still on paper. Knowing your startup costs and your personal runway won't make the numbers bigger, but it will make them clear.",
      step: "One step: list your startup costs, then work out how many months of personal bills you could cover with no income from the business. Talk it through with an accountant.",
      link: { label: "Run your numbers", href: "/resources/medspa-profit-calculator" },
    },
    business: {
      review: false,
      body: "You're skilled at your clinical work. Pricing, bookkeeping, contracts and hiring are learnable skills too, and you don't need to master all of them before you open.",
      step: "One step: pick the one you're least sure about and find someone who does it well: an accountant, a mentor, a course.",
      link: { label: "See the challenge", href: "/clinician-to-ceo" },
    },
    support: {
      review: false,
      body: "As an owner, the final decision is yours. The people at home and the advisors around you are who you lean on when the months get hard.",
      step: "One step: have one honest conversation this week, with the people at home or with an owner a few years ahead of you.",
      link: { label: "Book a call with Anita", href: "/book" },
    },
    market: {
      review: false,
      body: "A business needs clients who want what you offer, at a price that works. Knowing who they are and what else they can choose from is what lets you stand out.",
      step: "One step: talk to three people who are the clients you want to serve. Ask what they look for and what they've paid before.",
      link: { label: "Get the startup checklist", href: "/resources/clinician-to-ceo-startup-checklist" },
    },
  } satisfies Record<Dimension, { review: boolean; body: string; step: string; link: { label: string; href: string } }>,
  reviewNeeded: "[NEEDED: Anita/attorney review]",
  capture: {
    heading: "Get your next steps by email",
    body: "We'll send the three steps for your stage, plus the startup checklist. Your answers aren't sent, only your stage.",
    button: "Email me my next steps",
    success: "Check your inbox to confirm, and your next steps will follow.",
  },
  disclaimer:
    "This self-check is for reflection. It isn't legal, financial, licensing or career advice, and it can't tell you whether you may own or run a practice where you live. Rules differ by state and by licence. Check with a qualified healthcare attorney before you decide.",
} as const;

/** Question wording from docs/content/resources/readiness-quiz.md. Ids, option ids, order and points stay in lib/tools/readiness-quiz. */
export const QUESTION_TEXT: Record<string, { prompt: string; options: Record<string, string> }> = {
  "status": {
    prompt: "Which sounds most like you right now?",
    options: {
      a: "I'm curious about owning a practice or health business one day",
      b: "I'm actively looking into what it would take",
      c: "I've decided to open one, and I'm planning or setting it up",
      d: "I already own and run a practice or health business",
    },
  },
  "clinical-experience": {
    prompt: "How much hands-on experience do you have with the services you'd want to offer?",
    options: {
      a: "I haven't started training in them yet",
      b: "I'm training in them, or I'm new to providing them",
      c: "I provide them regularly in my current role",
      d: "I provide them regularly and also train or lead others",
    },
  },
  "state-rules": {
    prompt: "Have you looked into what your state requires for the business you have in mind? For example: who can own it, supervision, or medical director rules.",
    options: {
      a: "Not yet",
      b: "I know the rules vary by state, but I haven't looked into mine",
      c: "I've read up on it myself",
      d: "I've gone over it with a healthcare attorney or advisor",
    },
  },
  "personal-runway": {
    prompt: "If the business made little or no profit for the first several months, how would you pay your personal bills?",
    options: {
      a: "I haven't thought about it yet",
      b: "I have a rough idea",
      c: "I have savings or other income set aside, but I haven't counted the months",
      d: "I have a written plan for how many months I can cover",
    },
  },
  "startup-costs": {
    prompt: "How clear are you on your startup costs: space, equipment, insurance, software and supplies?",
    options: {
      a: "I don't know yet",
      b: "I have a rough guess",
      c: "I've listed them and gathered some quotes",
      d: "I have a full budget with quotes and a plan to fund it",
    },
  },
  "pricing": {
    prompt: "Have you worked out what you'd charge for each service, and what each one costs you to deliver?",
    options: {
      a: "Not yet",
      b: "I've looked at what others charge",
      c: "I've set draft prices",
      d: "I've set prices, and I know my cost and margin on each service",
    },
  },
  "business-basics": {
    prompt: "How comfortable are you with the business basics: bookkeeping, contracts, hiring and marketing?",
    options: {
      a: "Not comfortable yet",
      b: "I know a little",
      c: "Comfortable with some, and I know where I'll need help",
      d: "I've handled most of these before, in a job or a business",
    },
  },
  "home-support": {
    prompt: "How do the people closest to you feel about you starting a business?",
    options: {
      a: "I haven't talked with them about it yet",
      b: "They have concerns",
      c: "They're supportive",
      d: "They're supportive and ready to help in practical ways",
    },
  },
  "advisors": {
    prompt: "Who can you turn to for business advice?",
    options: {
      a: "No one yet",
      b: "One or two people, informally",
      c: "A mentor or a peer group of owners",
      d: "A mentor, plus professional advisors like an accountant and an attorney",
    },
  },
  "ideal-client": {
    prompt: "How clearly can you describe the clients you want to serve?",
    options: {
      a: "I haven't thought about it yet",
      b: "I have a general idea",
      c: "I can describe them and what they want",
      d: "I can describe them, and I've talked with people like them",
    },
  },
  "local-market": {
    prompt: "Do you know what similar businesses near you offer and charge?",
    options: {
      a: "Not yet",
      b: "I've looked at a few websites",
      c: "I've compared several on services and prices",
      d: "I've compared them, and I know how mine would be different",
    },
  },
};
