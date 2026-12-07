"use client";

import { useActionState, useId } from "react";
import { subscribe } from "@/lib/mailchimp/actions";
import type { SignupState } from "@/lib/mailchimp/signup";
import type { FormLocation, Interest, LeadSource, QuizStage } from "@/lib/mailchimp/tags";
import { SpamFields } from "./spam-fields";
import { TurnstileWidget } from "./turnstile-widget";

const INTEREST_LABELS: Record<Interest, string> = {
  practice: "Starting or growing a practice",
  medspa: "MedSpa",
  wellness: "Wellness",
  aesthetics: "Aesthetics",
  leadership: "Leadership",
};

/**
 * One email signup form for every placement (unstyled). Mailchimp double
 * opt-in: people get a confirmation email first. Tags come from props that
 * the SERVER validates against the tag map; the resource tag is looked up in
 * Sanity by slug, never taken from the browser.
 * analytics: generate_lead { form_location, lead_source, interest } when status becomes "done".
 */
export function SignupForm({
  formLocation,
  leadSource,
  resourceSlug,
  quizStage,
  askInterest = false,
  heading,
  buttonLabel,
  consent,
}: {
  formLocation: FormLocation;
  leadSource?: LeadSource;
  resourceSlug?: string;
  quizStage?: QuizStage;
  askInterest?: boolean;
  heading?: string | null;
  buttonLabel?: string | null;
  consent?: string | null;
}) {
  const [state, action, pending] = useActionState<SignupState, FormData>(subscribe, { status: "idle" });
  const id = useId();

  if (state.status === "done") {
    return <p role="status">Thanks! Check your inbox and confirm your email to finish signing up.</p>;
  }

  return (
    <form action={action} noValidate aria-labelledby={heading ? `${id}-heading` : undefined}>
      {heading && <h2 id={`${id}-heading`}>{heading}</h2>}
      <input type="hidden" name="formLocation" value={formLocation} />
      {leadSource && <input type="hidden" name="leadSource" value={leadSource} />}
      {resourceSlug && <input type="hidden" name="resource" value={resourceSlug} />}
      {quizStage && <input type="hidden" name="quizStage" value={quizStage} />}
      <p>
        <label htmlFor={`${id}-first`}>First name (optional)</label>
        <input id={`${id}-first`} name="firstName" autoComplete="given-name" maxLength={60} />
      </p>
      <p>
        <label htmlFor={`${id}-email`}>Email</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(state.errors?.email)}
          aria-describedby={`${id}-email-error`}
        />
        <span id={`${id}-email-error`}>{state.errors?.email}</span>
      </p>
      {askInterest && (
        <p>
          <label htmlFor={`${id}-interest`}>What are you building? (optional)</label>
          <select id={`${id}-interest`} name="interest" defaultValue="">
            <option value="">Choose one</option>
            {Object.entries(INTEREST_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </p>
      )}
      <SpamFields />
      <TurnstileWidget resetKey={state} />
      <button type="submit" disabled={pending}>
        {pending ? "Sending…" : (buttonLabel ?? "Sign up")}
      </button>
      <p>{consent ?? "[NEEDED: consent text: what they'll get, how often, and that they can unsubscribe any time]"}</p>
      <p role="alert">
        {state.status === "invalid" && (state.message ?? "Please check the field above.")}
        {state.status === "blocked" && state.message}
        {state.status === "not-configured" && "Email signup isn’t connected yet. [NEEDED: Mailchimp and Turnstile keys]"}
        {state.status === "error" && "We couldn’t sign you up just now. Please try again in a few minutes."}
      </p>
    </form>
  );
}
