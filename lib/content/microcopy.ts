/**
 * Shared site microcopy from docs/content/microcopy/forms-and-site.md (final
 * copy; [REVIEW] items are marked there). Keep wording in sync with that file.
 */

export const NAV_COPY = {
  skipLink: "Skip to main content",
  homeLinkName: "Anita Lee Consulting, home",
  bookCall: "Book a call",
  menuOpen: "Menu",
  menuClose: "Close menu",
  memberSignIn: "Member sign in",
} as const;

export const SIGNUP_COPY = {
  firstNameLabel: "First name (optional)",
  emailLabel: "Email",
  interestLabel: "What are you building?",
  /** Value "" = "Not sure yet": no interest tag (content README D11). */
  interestOptions: [
    { value: "practice", label: "A private practice" },
    { value: "medspa", label: "A medspa" },
    { value: "wellness", label: "A wellness business" },
    { value: "aesthetics", label: "An aesthetics business" },
    { value: "", label: "Not sure yet" },
  ],
  buttonChecklist: "Email me the checklist",
  buttonGeneric: "Sign me up",
  buttonFooter: "Send it",
  sending: "Sending…",
  errors: {
    emailEmpty: "Enter your email address.",
    emailInvalid: "That email doesn't look right. Check for a typo, like a missing \"@\" or \".com\".",
    spam: "We couldn't confirm you're not a bot. Please try again.",
    rateLimited: "Too many tries in a row. Please wait a few minutes and try again.",
    server: "Something went wrong and you weren't signed up. Your details are still here. Try again, or email info@anitaleeconsulting.com.",
    notConnected: "Sign-up isn't connected yet.",
    offline: "You're offline. Your details are still here. Try again when you're connected.",
  },
  successHeading: "Check your inbox to confirm.",
  successBody: "We've sent you a link. Click it and your checklist is on its way.",
  /**
   * Long consent line [REVIEW: Anita/attorney]. The content file reads "…about
   * building a clinician-owned business, about [NEEDED: frequency, e.g. once a
   * week]." Until the frequency exists, the ", about …" clause is left out
   * rather than shown half-finished.
   */
  consentLong: {
    before: "You'll get the checklist and an email to confirm your subscription. After that, Anita sends emails about building a clinician-owned business",
    frequencyNeeded: "frequency, e.g. once a week",
    after: ". Unsubscribe anytime.",
  },
  consentShort: "Confirm by email. Unsubscribe anytime.",
  privacyLink: "Privacy policy",
} as const;

export const FOOTER_COPY = {
  tagline: "Align · Build · Create",
  entityLine:
    "Anita Lee Consulting helps healthcare professionals start, structure and scale their own businesses, including practices, medspas, and wellness and aesthetics businesses. Anita Lee also speaks and consults on leadership.",
  signupHeading: "Get the startup checklist",
  disclaimer: "Educational content, not legal, financial or clinical advice.",
  disclaimerLink: "Read the full disclaimer.",
  privacyChoices: "Your privacy choices",
  youtubeSuffix: "(opens YouTube)",
  instagramSuffix: "on Instagram",
} as const;

export const CONSENT_COPY = {
  regionLabel: "Cookie choices",
  text: "Can we use Google Analytics? It shows Anita which pages help people. It stays off unless you say yes.",
  privacyLink: "Privacy policy",
  allow: "Allow analytics",
  deny: "No thanks",
  settingsHeading: "Your privacy choices",
  settingsBody:
    "Analytics (Google Analytics 4): counts visits and which pages are used. No ads, no selling of data. Payment (Stripe) and booking (Cal.com) only load when you use them, because they're needed for the thing you asked for.",
  toggleLabel: "Analytics",
  save: "Save my choice",
  saved: "Saved. You can change this anytime from \"Your privacy choices\" in the footer.",
  close: "Close",
} as const;
