"use client";

import { useActionState } from "react";
import { submitSpeakingInquiry, type InquiryState } from "./actions";

const INITIAL: InquiryState = { status: "idle", errors: {} };

export function SpeakingInquiryForm() {
  const [state, action, pending] = useActionState(submitSpeakingInquiry, INITIAL);

  return (
    <form action={action} noValidate>
      <p role="status">
        {state.status === "not-connected" &&
          "[NEEDED: inquiry delivery is connected in phase 4] Your details were checked but not sent. Please email us for now."}
        {state.status === "invalid" && "Please fix the fields marked below."}
      </p>
      <p>
        <label htmlFor="inquiry-name">Name</label>
        <input
          id="inquiry-name"
          name="name"
          autoComplete="name"
          required
          aria-invalid={Boolean(state.errors.name)}
          aria-describedby="inquiry-name-error"
        />
        <span id="inquiry-name-error">{state.errors.name}</span>
      </p>
      <p>
        <label htmlFor="inquiry-email">Email</label>
        <input
          id="inquiry-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(state.errors.email)}
          aria-describedby="inquiry-email-error"
        />
        <span id="inquiry-email-error">{state.errors.email}</span>
      </p>
      <p>
        <label htmlFor="inquiry-org">Organization</label>
        <input id="inquiry-org" name="organization" autoComplete="organization" />
      </p>
      <p>
        <label htmlFor="inquiry-date">Event date (if known)</label>
        <input id="inquiry-date" name="eventDate" type="date" />
      </p>
      <p>
        <label htmlFor="inquiry-message">About the event</label>
        <textarea
          id="inquiry-message"
          name="message"
          rows={5}
          required
          aria-invalid={Boolean(state.errors.message)}
          aria-describedby="inquiry-message-error"
        />
        <span id="inquiry-message-error">{state.errors.message}</span>
      </p>
      <p hidden>
        <label htmlFor="inquiry-website">Leave this empty</label>
        <input id="inquiry-website" name="website" tabIndex={-1} autoComplete="off" />
      </p>
      <button type="submit" disabled={pending}>
        {pending ? "Checking…" : "Request availability"}
      </button>
    </form>
  );
}
