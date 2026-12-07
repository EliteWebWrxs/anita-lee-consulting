"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { Needed } from "@/components/content/needed";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { track } from "@/lib/analytics/events";
import { isEmail } from "@/lib/forms/validate";
import { showNeeded } from "@/lib/content/needed";
import { SIGNUP_COPY } from "@/lib/content/microcopy";
import { subscribe } from "@/lib/mailchimp/actions";
import type { ResourceResult } from "@/lib/forms/resource-result";
import type { SignupState } from "@/lib/mailchimp/signup";
import type { FormLocation, LeadSource, QuizStage } from "@/lib/mailchimp/tags";
import { SpamFields } from "./spam-fields";
import { TurnstileWidget } from "./turnstile-widget";
import { FieldError, Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";

type ClientIssue = "offline" | null;

function emailError(value: string): string | null {
  if (!value.trim()) return SIGNUP_COPY.errors.emailEmpty;
  if (!isEmail(value.trim().toLowerCase())) return SIGNUP_COPY.errors.emailInvalid;
  return null;
}

/** Alert text for a server result, from the content's error table. */
function serverAlert(state: SignupState): string | null {
  switch (state.status) {
    case "blocked":
      return state.reason === "rate_limited" ? SIGNUP_COPY.errors.rateLimited : SIGNUP_COPY.errors.spam;
    case "error":
      return state.message ?? SIGNUP_COPY.errors.server;
    case "not-configured":
      return showNeeded() ? null : SIGNUP_COPY.errors.server;
    case "invalid":
      return state.errors?.email ? null : (state.message ?? SIGNUP_COPY.errors.server);
    default:
      return null;
  }
}

/**
 * One email signup form for every placement (docs/design-spec.md 4.5).
 * Mailchimp double opt-in; tags are validated on the server against the tag
 * map, the resource tag is looked up in Sanity by slug. Client checks only
 * improve feedback: the server action validates again.
 * Variants: `standard` (first name, email, optional interest, long consent)
 * and `compact` (footer and popup: email only, short consent).
 * analytics: generate_lead { form_location, lead_source, interest } when status becomes "done".
 */
export function SignupForm({
  formLocation,
  leadSource,
  resourceSlug,
  quizStage,
  resourceResult,
  askInterest = false,
  heading,
  headingLevel = 2,
  buttonLabel,
  consent,
  variant = "standard",
  successCopy,
}: {
  formLocation: FormLocation;
  leadSource?: LeadSource;
  resourceSlug?: string;
  quizStage?: QuizStage;
  resourceResult?: ResourceResult;
  askInterest?: boolean;
  heading?: string | null;
  headingLevel?: 2 | 3;
  buttonLabel?: string | null;
  /** Consent line from Sanity (e.g. a resource landing page); defaults to the content's line. */
  consent?: string | null;
  variant?: "standard" | "compact";
  /** Placement-specific success text (e.g. the popup's single line). */
  successCopy?: { heading: string; body?: string };
}) {
  const [state, action, pending] = useActionState<SignupState, FormData>(subscribe, { status: "idle" });
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [issue, setIssue] = useState<ClientIssue>(null);
  const id = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const compact = variant === "compact";
  const Heading = headingLevel === 2 ? "h2" : "h3";

  useEffect(() => {
    if (state.status === "done") {
      successRef.current?.focus();
      track("generate_lead", { form_location: formLocation, lead_source: leadSource ?? resourceSlug ?? "newsletter" });
    } else if (state.status === "error" || state.status === "blocked" || state.status === "invalid") {
      track("form_error", { area: "signup", error_code: state.status });
    }
    // One event per server answer (the state object changes once per submit).
  }, [state, formLocation, leadSource, resourceSlug]);

  if (state.status === "done") {
    const successBody = successCopy ? successCopy.body : SIGNUP_COPY.successBody;
    return (
      <div role="status" className="border-t-2 border-teal bg-paper p-6 text-ink">
        <Heading ref={successRef} tabIndex={-1} className="text-h3 font-semibold">
          {successCopy?.heading ?? SIGNUP_COPY.successHeading}
        </Heading>
        {successBody && <p className="mt-2">{successBody}</p>}
      </div>
    );
  }

  const clientError = touched ? emailError(email) : null;
  const fieldError = clientError ?? (state.status === "invalid" && state.errors?.email ? SIGNUP_COPY.errors.emailInvalid : null);
  const alert = issue === "offline" ? SIGNUP_COPY.errors.offline : serverAlert(state);
  const label = buttonLabel ?? (compact ? SIGNUP_COPY.buttonFooter : SIGNUP_COPY.buttonGeneric);

  return (
    <form
      action={action}
      noValidate
      aria-labelledby={heading ? `${id}-heading` : undefined}
      onSubmit={(e) => {
        setTouched(true);
        if (emailError(email)) {
          e.preventDefault();
          emailRef.current?.focus();
          return;
        }
        if (!navigator.onLine) {
          e.preventDefault();
          setIssue("offline");
          return;
        }
        setIssue(null);
      }}
    >
      {heading && (
        <Heading id={`${id}-heading`} className="text-h3 font-semibold text-fg">
          {heading}
        </Heading>
      )}
      <input type="hidden" name="formLocation" value={formLocation} />
      {leadSource && <input type="hidden" name="leadSource" value={leadSource} />}
      {resourceSlug && <input type="hidden" name="resource" value={resourceSlug} />}
      {quizStage && <input type="hidden" name="quizStage" value={quizStage} />}
      {resourceResult && <input type="hidden" name="resourceResult" value={JSON.stringify(resourceResult)} />}

      <div className={`flex flex-col gap-4 ${heading ? "mt-5" : ""}`}>
        {!compact && (
          <div>
            <Label htmlFor={`${id}-first`}>
              {SIGNUP_COPY.firstNameLabel}
            </Label>
            <Input id={`${id}-first`} name="firstName" autoComplete="given-name" maxLength={60} className="mt-3" />
          </div>
        )}
        <div>
          <Label htmlFor={`${id}-email`}>
            {SIGNUP_COPY.emailLabel}
          </Label>
          <Input
            ref={emailRef}
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={fieldError ? true : undefined}
            aria-describedby={fieldError ? `${id}-email-error` : undefined}
            className="mt-3"
          />
          {fieldError && (
            <FieldError id={`${id}-email-error`} className="mt-2">
              <Icon name="error" size={16} className="mt-0.5" />
              <span>{fieldError}</span>
            </FieldError>
          )}
        </div>
        {askInterest && !compact && (
          <div>
            <Label htmlFor={`${id}-interest`}>
              {SIGNUP_COPY.interestLabel}
            </Label>
            <NativeSelect id={`${id}-interest`} name="interest" defaultValue="" className="mt-3">
              {SIGNUP_COPY.interestOptions.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </div>
        )}
        <SpamFields />
        <TurnstileWidget resetKey={state} />

        {alert && (
          <FieldError role="alert" className="border-l-2 border-danger pl-3">
            <Icon name="error" size={16} className="mt-0.5" />
            <span>{alert}</span>
          </FieldError>
        )}
        {state.status === "not-configured" && <Needed>{SIGNUP_COPY.errors.notConnected}</Needed>}

        <div>
          {(formLocation === "resource_landing" || resourceResult) && (
            <p className="mb-4 max-w-[60ch] text-small text-fg-muted">
              By submitting, you share your contact details{resourceResult ? " and result summary" : " and resource request"} with Anita for follow-up and join her email list through Mailchimp. Unsubscribe anytime.
              {resourceResult?.kind === "quiz" && " Your individual answers aren't emailed."}
              {resourceResult?.kind === "calculator" && " Only your estimated revenue, costs and profit are emailed; individual service entries aren't included."}
            </p>
          )}
          <Button
            type="submit"
            variant="primary"
            size={compact ? "md" : "lg"}
            loading={pending}
            loadingLabel={SIGNUP_COPY.sending}
            className="w-full sm:w-auto"
          >
            {label}
          </Button>
          {consent ? <p className="mt-3 max-w-[60ch] text-small text-fg-muted">{consent}</p> : <ConsentLine compact={compact || Boolean(resourceResult)} />}
        </div>
      </div>
    </form>
  );
}

function ConsentLine({ compact }: { compact: boolean }) {
  const privacy = (
    <Link href="/privacy" className="inline-link">
      {SIGNUP_COPY.privacyLink}
    </Link>
  );
  if (compact) {
    return (
      <p className="mt-3 text-small text-fg-muted">
        {SIGNUP_COPY.consentShort} {privacy}
      </p>
    );
  }
  const { before, frequencyNeeded, after } = SIGNUP_COPY.consentLong;
  return (
    <p className="mt-3 max-w-[60ch] text-small text-fg-muted">
      {before}
      {showNeeded() && (
        <>
          , about <Needed inline>{frequencyNeeded}</Needed>
        </>
      )}
      {after} {privacy}
    </p>
  );
}
