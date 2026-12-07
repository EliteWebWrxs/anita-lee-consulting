"use client";

import { useActionState, useId } from "react";
import type { InquiryState } from "@/lib/forms/inquiry";
import { submitContactMessage, submitSpeakingInquiry } from "@/lib/forms/inquiry-actions";
import { SpamFields } from "./spam-fields";
import { TurnstileWidget } from "./turnstile-widget";

const INITIAL: InquiryState = { status: "idle", errors: {} };

/**
 * Speaking inquiry and contact forms (unstyled). Delivered to Anita's inbox
 * by email; nothing is stored on the site. On failure the typed text stays
 * in the form and the visitor is told to email directly.
 */
export function InquiryForm({ kind, fallbackEmail }: { kind: "speaking" | "contact"; fallbackEmail?: string | null }) {
  const [state, action, pending] = useActionState(kind === "speaking" ? submitSpeakingInquiry : submitContactMessage, INITIAL);
  const id = useId();
  const field = (name: string) => `${id}-${name}`;
  const emailDirect = fallbackEmail ? (
    <a href={`mailto:${fallbackEmail}`}>{fallbackEmail}</a>
  ) : (
    "[NEEDED: public contact email in Site settings]"
  );

  if (state.status === "sent") {
    return (
      <p role="status">
        Thank you. Your message was sent{kind === "speaking" ? " and we’ll reply about availability" : ""}. [NEEDED: copy: reply time]
      </p>
    );
  }

  return (
    <form action={action} noValidate>
      <p role="alert">
        {state.status === "invalid" && "Please fix the fields marked below."}
        {state.status === "blocked" && state.message}
        {(state.status === "error" || state.status === "not-configured") && (
          <>
            We couldn’t send your message. Please email {emailDirect} directly.
            {state.status === "not-configured" && " [NEEDED: Resend and Turnstile keys]"}
          </>
        )}
      </p>
      <p>
        <label htmlFor={field("name")}>Name</label>
        <input id={field("name")} name="name" autoComplete="name" required aria-invalid={Boolean(state.errors.name)} aria-describedby={field("name-error")} />
        <span id={field("name-error")}>{state.errors.name}</span>
      </p>
      <p>
        <label htmlFor={field("email")}>Email</label>
        <input id={field("email")} name="email" type="email" autoComplete="email" required aria-invalid={Boolean(state.errors.email)} aria-describedby={field("email-error")} />
        <span id={field("email-error")}>{state.errors.email}</span>
      </p>

      {kind === "speaking" ? (
        <>
          <p>
            <label htmlFor={field("organization")}>Organization</label>
            <input id={field("organization")} name="organization" autoComplete="organization" />
          </p>
          <p>
            <label htmlFor={field("eventName")}>Event name</label>
            <input id={field("eventName")} name="eventName" />
          </p>
          <p>
            <label htmlFor={field("eventDate")}>Event date(s), if known</label>
            <input id={field("eventDate")} name="eventDate" />
          </p>
          <p>
            <label htmlFor={field("location")}>Location, or virtual</label>
            <input id={field("location")} name="location" />
          </p>
          <p>
            <label htmlFor={field("audienceSize")}>Audience size</label>
            <input id={field("audienceSize")} name="audienceSize" inputMode="numeric" />
          </p>
          <p>
            <label htmlFor={field("audienceType")}>Who is the audience?</label>
            <input id={field("audienceType")} name="audienceType" />
          </p>
          <p>
            <label htmlFor={field("budget")}>Budget range</label>
            <select id={field("budget")} name="budget" defaultValue="">
              <option value="">Prefer not to say</option>
              <option value="[NEEDED: budget ranges]">[NEEDED: budget ranges]</option>
            </select>
          </p>
        </>
      ) : (
        <p>
          <label htmlFor={field("role")}>I’m a…</label>
          <select id={field("role")} name="role" defaultValue="">
            <option value="">Choose one</option>
            <option value="clinician">Clinician</option>
            <option value="organization">Organization</option>
            <option value="other">Other</option>
          </select>
        </p>
      )}

      <p>
        <label htmlFor={field("message")}>{kind === "speaking" ? "About the event" : "Message"}</label>
        <span id={field("message-help")}>Please don’t include patient information or your own health information.</span>
        <textarea
          id={field("message")}
          name="message"
          rows={6}
          required
          aria-invalid={Boolean(state.errors.message)}
          aria-describedby={`${field("message-help")} ${field("message-error")}`}
        />
        <span id={field("message-error")}>{state.errors.message}</span>
      </p>
      <p>
        <input id={field("consent")} name="marketingConsent" type="checkbox" value="yes" />
        <label htmlFor={field("consent")}>Send me Anita’s emails too (optional, unsubscribe any time)</label>
      </p>
      <SpamFields />
      <TurnstileWidget resetKey={state} />
      <button type="submit" disabled={pending}>
        {pending ? "Sending…" : kind === "speaking" ? "Request availability" : "Send message"}
      </button>
    </form>
  );
}
