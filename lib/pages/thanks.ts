import { CHECKLIST } from "./checklist";

/** Copy: docs/content/pages/thanks-and-delivery.md (verbatim). Sanity's thank-you fields override when filled in. */
export const THANKS_SHARED = {
  confirmNote:
    "One more step: we've sent you an email to confirm your subscription. Click the button in it so the rest of the series reaches you. Don't see it? Check spam or promotions.",
  listFailed: "You've got the resource, but we couldn't add you to the email list just now. You can try again from the footer form any time.",
} as const;

export type ThanksCopy = {
  title: string;
  heading: string;
  body: string;
  /** Delivery button. `kind: "download"` uses the Sanity file URL; "link" goes to `href`. */
  action?: { kind: "download"; label: string } | { kind: "link"; label: string; href: string };
  confirmNote: boolean;
  next: { heading?: string; body?: string; label: string; href: string };
};

const CHALLENGE = "/clinician-to-ceo";

export const THANKS: Record<string, ThanksCopy> = {
  [CHECKLIST.slug]: {
    title: "Your checklist is ready",
    heading: "Your checklist is ready.",
    body: "Download it now, print it or save it to your phone. Work through it one section at a time; it's built to be used, not read once.",
    action: { kind: "download", label: "Download the checklist (PDF, [NEEDED: file size once the PDF exists])" },
    confirmNote: true,
    next: {
      heading: "Want to work through it with others?",
      body: "The Clinician to CEO challenge is five days on structure, numbers and decisions. General Admission $97, VIP $197 with live Q&A.",
      label: "See the challenge",
      href: CHALLENGE,
    },
  },
  "medspa-profit-calculator": {
    title: "Your worksheet is on its way",
    heading: "Your calculator worksheet is on its way.",
    body: "[NEEDED: developer to confirm what is emailed] You'll get a link back to the calculator and a short guide to reading your results. Your numbers weren't saved or sent anywhere, so keep the tab open or note them down.",
    action: { kind: "link", label: "Back to the calculator", href: "/resources/medspa-profit-calculator" },
    confirmNote: true,
    next: {
      heading: "Turn the numbers into a plan.",
      body: "The Clinician to CEO challenge spends five days on business structure, financial clarity and the decisions behind them.",
      label: "See the challenge",
      href: CHALLENGE,
    },
  },
  "practice-ownership-readiness-quiz": {
    title: "Your plan is on its way",
    heading: "Your next-steps plan is on its way.",
    body: "We'll email the three next steps for your stage, plus the startup checklist to go with them.",
    confirmNote: true,
    next: { heading: "Ready to move on one of them?", body: "Five days. One decision to move forward.", label: "See the challenge", href: CHALLENGE },
  },
  newsletter: {
    title: "You're almost on the list",
    heading: "Check your inbox.",
    body: "We've sent an email to confirm your subscription. Click the button in it and the startup checklist will be on its way. [NEEDED: decide whether footer/popup signups get the checklist automatically; the popup offers it]",
    confirmNote: false,
    next: { label: "See the challenge", href: CHALLENGE },
  },
};

export const SUBSCRIBED: ThanksCopy = {
  title: "You're subscribed",
  heading: "You're in. Welcome.",
  body: "Your email is confirmed. Your first email from Anita is on its way, with your checklist attached if you asked for it.",
  action: { kind: "link", label: "Download the startup checklist", href: `/thanks/${CHECKLIST.slug}` },
  confirmNote: false,
  next: { label: "Take the free self-check and see where you are on the circle.", href: "/resources/practice-ownership-readiness-quiz" },
};

export const PURCHASE_THANKS = {
  title: "Payment received",
  heading: "Payment received. Thank you.",
  body: "Your access is being set up now. Within a few minutes you'll get an email with a link to sign in and start. Stripe sends your receipt separately.",
  whatNowHeading: "What to do now",
  whatNow: [
    "Look for an email from Anita Lee Consulting. Check spam or promotions if it isn't there in 10 minutes.",
    "Already have an account? Sign in with the email you used to pay.",
    "Paid with a different email than your account? The email includes a link to add the purchase to your account.",
  ],
  signIn: "Go to sign in",
  home: "Back to home",
  help: { lead: "Nothing after 15 minutes? Email ", email: "info@anitaleeconsulting.com", tail: " with the email you paid with. Don't send card details." },
} as const;
