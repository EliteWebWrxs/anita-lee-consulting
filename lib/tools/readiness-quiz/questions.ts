import type { Dimension, QuizOption, QuizQuestion, Stage } from "./types";

/**
 * "Are You Ready to Own a Practice?" quiz content.
 *
 * WORKING DRAFT. [NEEDED: Anita to approve questions, options, weights,
 * stage thresholds and tag names.] The content writer refines wording in
 * phase 2. Keep ids stable once live: answers and analytics refer to them.
 *
 * Rules for this content (docs/research.md section 8):
 * - Self-reflection only. Never tell someone they are "ready" or "allowed"
 *   to own or practise. No state-specific legal answers.
 * - Questions touching licensing or scope carry `reviewFlags` for attorney
 *   review.
 *
 * Scoring design: each scored question feeds one dimension, options score
 * 0-3, and each dimension has two questions (max 6), so every dimension
 * counts equally in the total. A test enforces equal maximums.
 */

export const QUIZ_CONTENT_STATUS =
  "[NEEDED: Anita to approve questions, options, weights, stage thresholds and tag names]";

export const QUIZ_DISCLAIMER =
  "[NEEDED: Anita/attorney review] This quiz is a self-reflection tool. It is not legal, " +
  "financial, licensing or career advice, and it cannot tell you whether you may own or run " +
  "a practice where you live. Rules differ by state and by license; check with a qualified " +
  "healthcare attorney.";

export const DIMENSION_LABELS: Record<Dimension, string> = {
  clinical: "Clinical and licensing groundwork",
  financial: "Financial readiness",
  business: "Business skills",
  support: "Mindset and support",
  market: "Market clarity",
};

export const STAGE_LABELS: Record<Stage, string> = {
  exploring: "Exploring",
  planning: "Planning",
  launching: "Launching",
  scaling: "Scaling",
};

/** Builds four options scoring 0, 1, 2, 3 on one dimension. */
function ladder(dimension: Dimension, labels: [string, string, string, string]): QuizOption[] {
  return labels.map((label, points) => ({ id: String.fromCharCode(97 + points), label, points: { [dimension]: points } }));
}

export const QUESTIONS: QuizQuestion[] = [
  {
    id: "status",
    prompt: "Which best describes where you are right now?",
    reviewFlags: [],
    options: [
      { id: "a", label: "I'm curious about owning a practice or health business someday", points: {}, stageRule: "cap-at-planning" },
      { id: "b", label: "I'm actively researching what it would take", points: {} },
      { id: "c", label: "I've decided to open one and I'm working on a plan or setup steps", points: {} },
      { id: "d", label: "I already own and run a practice or health business", points: {}, stageRule: "owner" },
    ],
  },
  {
    id: "clinical-experience",
    prompt: "How much experience do you have delivering the services you'd want to offer?",
    reviewFlags: ["clinical-scope"],
    options: ladder("clinical", [
      "I haven't started training in them yet",
      "I'm training in them or newly practicing",
      "I deliver them regularly in my current role",
      "I deliver them regularly and also train or lead others",
    ]),
  },
  {
    id: "state-rules",
    prompt:
      "Have you looked into what your state requires for the kind of business you want (for example ownership, supervision or medical director rules)?",
    reviewFlags: ["licensing"],
    options: ladder("clinical", [
      "Not yet",
      "I know the rules vary by state, but I haven't looked yet",
      "I've read up on it myself",
      "I've reviewed it with a healthcare attorney or advisor",
    ]),
  },
  {
    id: "personal-runway",
    prompt: "If your business made little or no profit for the first several months, how would you cover your personal bills?",
    reviewFlags: ["financial"],
    options: ladder("financial", [
      "I haven't thought about it yet",
      "I have a rough idea",
      "I have savings or other income set aside, but no set number of months",
      "I have a written plan for how many months I can cover",
    ]),
  },
  {
    id: "startup-costs",
    prompt: "How clear are your startup costs (space, equipment, insurance, software, supplies)?",
    reviewFlags: ["financial"],
    options: ladder("financial", [
      "I don't know yet",
      "I have a rough guess",
      "I've listed them and gathered some quotes",
      "I have a full budget with quotes and a plan for funding it",
    ]),
  },
  {
    id: "pricing",
    prompt: "Have you worked out how you'd price your services and what each one costs you to deliver?",
    reviewFlags: [],
    options: ladder("business", [
      "Not yet",
      "I've looked at what others charge",
      "I've set draft prices",
      "I've set prices and know my cost and margin for each service",
    ]),
  },
  {
    id: "business-basics",
    prompt: "How comfortable are you with business basics like bookkeeping, contracts, hiring and marketing?",
    reviewFlags: [],
    options: ladder("business", [
      "Not comfortable yet",
      "I know a little",
      "Comfortable with some, and I know where I need help",
      "I've handled most of these before, in a job or a business",
    ]),
  },
  {
    id: "home-support",
    prompt: "How do the important people in your life feel about you starting a business?",
    reviewFlags: [],
    options: ladder("support", [
      "I haven't talked with them about it yet",
      "They have concerns",
      "They're supportive",
      "They're supportive and ready to help in practical ways",
    ]),
  },
  {
    id: "advisors",
    prompt: "Who can you turn to for business advice?",
    reviewFlags: [],
    options: ladder("support", [
      "No one yet",
      "One or two informal contacts",
      "A mentor or a peer group of owners",
      "A mentor plus professional advisors, such as an accountant and an attorney",
    ]),
  },
  {
    id: "ideal-client",
    prompt: "How clearly can you describe the clients you want to serve?",
    reviewFlags: [],
    options: ladder("market", [
      "I haven't thought about it yet",
      "I have a general idea",
      "I can describe them and what they want",
      "I can describe them and I've talked with people like them",
    ]),
  },
  {
    id: "local-market",
    prompt: "Do you know what similar businesses near you offer and charge?",
    reviewFlags: [],
    options: ladder("market", [
      "Not yet",
      "I've looked at a few websites",
      "I've compared several on services and prices",
      "I've compared them and know how mine would be different",
    ]),
  },
];

/**
 * Stage thresholds on the overall score (percent of maximum points).
 * Lower bound is inclusive: exactly 40% is "planning".
 * [NEEDED: Anita to approve thresholds.]
 */
export const STAGE_THRESHOLDS_PERCENT = { planning: 40, launching: 70 } as const;

/** Per-dimension level thresholds, same inclusive rule. [NEEDED: approval] */
export const LEVEL_THRESHOLDS_PERCENT = { building: 40, strong: 70 } as const;
