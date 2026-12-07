import { isEmail, normalizeEmail, readText } from "@/lib/forms/validate";
import { checkSpam } from "@/lib/forms/spam";
import { errorCode, logIntegration } from "@/lib/integrations/log";
import type { MailchimpApi } from "./client";
import { upsertSignup } from "./contacts";
import { isFormLocation, isInterest, isLeadSource, isQuizStage, signupTags } from "./tags";

/**
 * Email signup logic shared by every form placement (inline, footer, popup,
 * resource landing, quiz and calculator results, challenge page). Kept free
 * of Next APIs so it can be tested; the server action in ./actions.ts wires
 * in headers, Sanity and redirects.
 */
export type SignupStatus = "idle" | "invalid" | "done" | "not-configured" | "error" | "blocked";
export type SignupState = {
  status: SignupStatus;
  message?: string;
  errors?: { email?: string };
  /** Why a "blocked" result was blocked, so the form can show the matching content message. */
  reason?: "rate_limited" | "spam_check";
};

export type SignupDeps = {
  ip: string | null;
  api: MailchimpApi | null;
  /** Looks up the Mailchimp tag of a free resource by slug (Sanity). null = no such resource. */
  resourceTag(slug: string): Promise<string | null>;
  fetchImpl?: typeof fetch;
};

export type SignupResult = SignupState & { resourceSlug: string | null; delivered: boolean };

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function handleSignup(form: FormData, deps: SignupDeps): Promise<SignupResult> {
  const email = normalizeEmail(readText(form, "email", 254));
  const firstName = readText(form, "firstName", 60) || null;
  const formLocation = readText(form, "formLocation", 40);
  const resourceSlugRaw = readText(form, "resource", 96);
  const resourceSlug = SLUG_PATTERN.test(resourceSlugRaw) ? resourceSlugRaw : null;
  const base = { resourceSlug, delivered: false };

  if (!isFormLocation(formLocation)) return { ...base, status: "invalid", message: "This form is misconfigured." };
  if (!isEmail(email)) return { ...base, status: "invalid", errors: { email: "Enter an email address like name@example.com." } };

  const spam = await checkSpam(form, { formName: "signup", ip: deps.ip, fetchImpl: deps.fetchImpl });
  if (!spam.ok) {
    if (spam.reason === "bot") return { ...base, status: "done", delivered: true }; // look normal, do nothing
    if (spam.reason === "not_configured") return { ...base, status: "not-configured" };
    return {
      ...base,
      status: "blocked",
      reason: spam.reason === "rate_limited" ? "rate_limited" : "spam_check",
      message: spam.reason === "rate_limited" ? "Too many attempts. Please wait a few minutes." : "Please complete the spam check and try again.",
    };
  }

  let resourceTag: string | null = null;
  if (resourceSlug) {
    resourceTag = await deps.resourceTag(resourceSlug);
    if (resourceTag === null) return { ...base, status: "invalid", message: "This resource isn’t available." };
  }

  if (!deps.api) return { ...base, status: "not-configured", delivered: true };

  const leadSource = readText(form, "leadSource", 40);
  const interest = readText(form, "interest", 40);
  const quizStage = readText(form, "quizStage", 40);
  const tags = signupTags({
    formLocation,
    leadSource: isLeadSource(leadSource) ? leadSource : resourceSlug ? "resource" : "newsletter",
    interest: isInterest(interest) ? interest : null,
    resourceTag,
    quizStage: isQuizStage(quizStage) ? quizStage : null,
  });

  try {
    const outcome = await upsertSignup(deps.api, { email, firstName, tags, ip: deps.ip });
    logIntegration("mailchimp.signup", { form: formLocation, outcome });
    return { ...base, status: "done", delivered: true };
  } catch (error) {
    logIntegration("mailchimp.signup", { form: formLocation, outcome: "failed", error: errorCode(error) }, "error");
    return { ...base, status: "error", delivered: true };
  }
}
