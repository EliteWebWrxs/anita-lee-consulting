/**
 * Speaking inquiry and contact form fields (docs/content/pages/speaking.md,
 * contact.md). One definition drives the form UI and the server validation,
 * so labels, options and required flags can't drift. Client-safe: no imports.
 */
export type InquiryKind = "speaking" | "contact";

export type InquiryFieldDef = {
  name: string;
  label: string;
  type: "text" | "email" | "select" | "textarea";
  required?: boolean;
  help?: string;
  options?: readonly string[];
  max: number;
  autoComplete?: string;
  /** Shown only while another field has this value (CSS :has, server ignores it otherwise). */
  showWhen?: { field: string; value: string };
  /** Full width in the two-column desktop layout. */
  wide?: boolean;
  /** Message when a required field is empty. */
  error?: string;
};

export const SPEAKING_TALKS = ["Ignite and Inspire", "Breakthrough Blueprint", "Leadership Excellence", "Not sure yet"] as const;

export const INQUIRY_FIELDS: Record<InquiryKind, readonly InquiryFieldDef[]> = {
  speaking: [
    { name: "name", label: "Your name", type: "text", required: true, max: 100, autoComplete: "name", error: "Enter your name." },
    { name: "email", label: "Email", type: "email", required: true, max: 254, autoComplete: "email" },
    { name: "organization", label: "Organization", type: "text", required: true, max: 150, autoComplete: "organization", error: "Enter your organization." },
    { name: "eventName", label: "Event name", type: "text", max: 150 },
    { name: "eventDate", label: "Event date(s)", type: "text", required: true, help: "A range or 'flexible' is fine.", max: 60, error: "Enter a date, a range or 'flexible'." },
    { name: "location", label: "Location", type: "select", required: true, options: ["In person", "Virtual", "Not decided yet"], max: 40 },
    { name: "cityState", label: "City and state", type: "text", max: 100, showWhen: { field: "location", value: "In person" } },
    { name: "audienceSize", label: "Audience size", type: "select", options: ["Under 50", "50 to 150", "150 to 500", "Over 500", "Not sure yet"], max: 40 },
    {
      name: "audienceType",
      label: "Who's in the audience?",
      type: "select",
      options: ["Nurses and clinical staff", "Physicians and providers", "Healthcare leaders and managers", "Business owners and entrepreneurs", "Mixed", "Other"],
      max: 60,
    },
    { name: "format", label: "Format", type: "select", options: ["Keynote", "Workshop", "Executive session", "Not sure yet"], max: 40 },
    { name: "talk", label: "Talk you're interested in", type: "select", options: SPEAKING_TALKS, max: 60 },
    // Budget range is omitted until Anita supplies ranges (content README #37).
    { name: "message", label: "Anything else Anita should know?", type: "textarea", help: "Goals for the session, theme, timing.", max: 4000, wide: true },
  ],
  contact: [
    { name: "name", label: "Your name", type: "text", required: true, max: 100, autoComplete: "name", error: "Enter your name." },
    { name: "email", label: "Email", type: "email", required: true, max: 254, autoComplete: "email" },
    {
      name: "role",
      wide: true,
      label: "I'm a…",
      type: "select",
      required: true,
      options: ["Clinician building a business", "Healthcare organization", "Member with a question about my course", "Press or partner", "Something else"],
      max: 60,
    },
    {
      name: "message",
      label: "Message",
      type: "textarea",
      required: true,
      help: "Please don't include patient information or your own health information.",
      max: 4000,
      error: "Enter your message.",
      wide: true,
    },
  ],
};

export const CONSENT_LABEL: Record<InquiryKind, string> = {
  speaking: "Send me Anita's emails about leadership and events. Unsubscribe anytime.",
  contact: "Send me Anita's emails about building a clinician-owned business. Unsubscribe anytime.",
};

/** Field errors. Email wording from docs/content/microcopy/forms-and-site.md; the rest are plain functional lines. */
export const INQUIRY_ERRORS = {
  choose: "Choose one option.",
  emailEmpty: "Enter your email address.",
  emailInvalid: "That email doesn't look right. Check for a typo, like a missing \"@\" or \".com\".",
  tooLong: (max: number) => `Please keep this under ${max} characters.`,
} as const;

/** Value for a select default on /contact?type=organization (consulting page link). */
export function contactRoleFromQuery(type: string | string[] | undefined): string | undefined {
  return type === "organization" ? "Healthcare organization" : undefined;
}
