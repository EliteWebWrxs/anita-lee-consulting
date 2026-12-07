import type { OrderStatus } from "@/supabase/types/database.types";

/**
 * Member area and auth microcopy, verbatim from docs/content/members/member-area.md.
 * Lesson page copy lives in ./lesson-copy.ts; ?error= / ?notice= strings in lib/auth/messages.ts.
 */

/** Sign-in code lifetime. Source: supabase/config.jsonc `otp_expiry: 3600`; confirm the hosted project matches (D7). */
const CODE_EXPIRY = "1 hour";
/** Password rule. Source: supabase/config.jsonc `minimum_password_length: 10`, `password_requirements: "letters_digits"`. */
export const PASSWORD_MIN_LENGTH = 10;

export const AUTH_COPY = {
  brand: "Anita Lee Consulting",
  backToSite: "← Back to the site",
  privacy: "Privacy",
  notConfigured: "Member sign-in isn't set up yet.",
  signIn: {
    title: "Sign in",
    body: "Enter the email you used to buy or join. We'll send you a 6-digit code.",
    email: "Email",
    button: "Email me a 6-digit code",
    sending: "Sending your code…",
    usePassword: "Use a password instead",
    otherEmail: "Bought with a different email?",
    note: "New here? You'll get access automatically when you buy a course or the challenge. There's no separate sign-up.",
  },
  code: {
    title: "Check your email",
    body: (email: string) => ({ lead: "We sent a 6-digit code to ", email, tail: `. It expires in ${CODE_EXPIRY}.` }),
    bodyNoEmail: `We sent a 6-digit code to your email. It expires in ${CODE_EXPIRY}.`,
    label: "6-digit code",
    button: "Sign in",
    checking: "Checking…",
    resend: "Send a new code",
    cooldown: (seconds: number) => `You can ask for a new code in ${seconds} s.`,
    differentEmail: "Use a different email",
    fallback: "The email also has a sign-in link if that's easier.",
  },
  password: {
    title: "Sign in with a password",
    email: "Email",
    password: "Password",
    show: "Show password",
    button: "Sign in",
    forgot: "Forgot your password?",
    useCode: "Email me a code instead",
  },
  reset: {
    title: "Reset your password",
    body: "Enter your email and we'll send a link to set a new password.",
    button: "Send reset link",
    sent: `If that email has an account, a reset link is on its way. It expires in ${CODE_EXPIRY}.`,
    /** The reset email carries both a link and a 6-digit code (lib/auth/actions.ts); this step takes the code. */
    codeLabel: "6-digit code",
    codeButton: "Continue",
    back: "Back to sign in",
  },
  update: {
    title: "Choose a new password",
    password: "New password",
    confirm: "Confirm new password",
    /** Design-spec 6.2 "rules that tick live"; the second rule mirrors supabase/config.jsonc. */
    rules: [`At least ${PASSWORD_MIN_LENGTH} characters`, "Letters and numbers"],
    button: "Save new password",
  },
  otherEmail: {
    title: "Bought with a different email?",
    body: "Your access email has a link that adds the purchase to the account you're signed in to. Open that email and tap",
    bodyButton: "Add to my account",
    cantFind: "Can't find the email? Send us the email address you paid with and we'll link it for you. Don't send card details.",
    contact: "Contact us",
  },
} as const;

export const CLAIM_COPY = {
  title: "Add a course to your account",
  signedInAs: "You're signed in as ",
  question: ". Add this to your account?",
  button: "Add to my account",
  notYou: "Not you? Sign out and use another account",
  used: "This link has already been used. If the course isn't in your account, contact us.",
  expired: "This link has expired. Contact us and we'll add the course for you.",
  invalid: "This link isn't valid. Check you copied the whole link, or contact us.",
  confirmError: "We couldn't add the course. The link may have been used already.",
  goToCourses: "Go to your courses",
  contact: "Contact us",
} as const;

export const DASHBOARD_COPY = {
  greeting: (firstName: string | null) => (firstName ? `Welcome back, ${firstName}.` : "Welcome back."),
  resumeEyebrow: "Pick up where you left off",
  courseModule: (course: string, moduleNumber: number) => `${course} · Module ${moduleNumber}`,
  lessonOf: (n: number, total: number) => `Lesson ${n} of ${total}`,
  resumeAt: (time: string) => `Resume at ${time}`,
  continue: "Continue",
  continueLabel: (title: string) => `Continue: ${title}`,
  coursesHeading: "Your courses",
  courseRow: (done: number, total: number) => `${done} of ${total} lessons`,
  status: { complete: "Complete", "in-progress": "In progress", "not-started": "Not started" },
  allCourses: "All your courses",
  allDone: "You've finished everything here. Nice work.",
  seeMore: "See what else is available",
  emptyHeading: "No courses on this account yet.",
  emptyBody: "If you've bought something, it may be under another email.",
  seeCourses: "See courses",
  linkOther: "Bought with another email? Link it",
  revoked: "No longer available.",
  revokedHelp: "This course isn't active on your account. Questions? Contact us.",
  paused: "Access paused.",
  pausedHelp: "There's an open question about this payment. Contact us and we'll sort it out.",
  expired: (date: string) => `Access ended on ${date}.`,
  expiredHelp: "Contact us if you think this is wrong.",
  claimed: "The course has been added to your account.",
  loading: "Loading your courses",
} as const;

export const COURSE_COPY = {
  back: "← Your courses",
  progress: (done: number, total: number) => `${done} of ${total} lessons complete`,
  resume: (n: number) => `Resume: Lesson ${n}`,
  start: "Start the course",
  review: "Review the course",
  module: (n: number, title: string) => `Module ${n}: ${title}`,
  moduleCount: (done: number, total: number) => `${done}/${total}`,
  completeHeading: "Course complete.",
  completeBody: (course: string) => `You finished ${course}. Your lessons and downloads stay here for you.`,
  /** Only shown in development while access periods are undecided. */
  completeAccess: "[NEEDED: access period wording if access isn't lifetime]",
} as const;

export const ACCOUNT_COPY = {
  title: "Account",
  email: { heading: "Email" },
  name: { heading: "Name", label: "Display name", save: "Save", saved: "Saved.", failed: "We couldn't save that. Please try again." },
  signInMethod: { heading: "Sign-in method", code: "Email code", password: "Password", setPassword: "Set a password" },
  appearance: "Appearance",
  textSize: "Text size",
  purchases: {
    heading: "Purchases and receipts",
    portal: "Receipts and payment methods",
    opening: "Opening…",
    none: "No purchases on this account yet. Courses given to you directly don't have receipts.",
    unavailable: "Billing is unavailable right now. Try again in a few minutes.",
  },
  help: { heading: "Help", lead: "Questions about your course or a payment? Email ", email: "info@anitaleeconsulting.com" },
  signOut: "Sign out",
} as const;

export const FORBIDDEN_COPY = {
  title: "This course isn't on your account.",
  signedInAs: "You're signed in as ",
  body: ". If you bought it with a different email, you can link it.",
  bodyNoEmail: "If you bought it with a different email, you can link it.",
  courses: "Go to your courses",
  linkOther: "Bought with another email? Link it",
  contact: "Contact us",
} as const;

/** Order status words for the purchases list (status as a word, never colour alone). Not in the content file: draft wording. */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  paid: "Paid",
  pending: "Pending",
  refunded: "Refunded",
  partially_refunded: "Partly refunded",
  disputed: "Under review",
  failed: "Failed",
  canceled: "Cancelled",
};
