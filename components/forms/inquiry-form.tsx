"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { ContentText, Needed } from "@/components/content/needed";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { track } from "@/lib/analytics/events";
import { isSlotRenderable } from "@/lib/content/needed";
import type { InquiryState } from "@/lib/forms/inquiry";
import { submitContactMessage, submitSpeakingInquiry } from "@/lib/forms/inquiry-actions";
import { CONSENT_LABEL, INQUIRY_FIELDS, type InquiryFieldDef, type InquiryKind } from "@/lib/forms/inquiry-fields";
import { SpamFields } from "./spam-fields";
import { TurnstileWidget } from "./turnstile-widget";
import { FieldError, FieldHelp, Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";

const INITIAL: InquiryState = { status: "idle", errors: {} };

/** Copy from docs/content/pages/speaking.md and contact.md. No auto-reply is built (README D4), so that sentence is left out. */
const COPY: Record<InquiryKind, { button: string; sentLead: string; sentReply: string; failed: string }> = {
  speaking: {
    button: "Send my inquiry",
    sentLead: "Thank you. Your inquiry is with Anita.",
    sentReply: "You'll hear back within [NEEDED: reply time].",
    failed: "We couldn't send your inquiry. Your details are still in the form. Please try again, or email info@anitaleeconsulting.com.",
  },
  contact: {
    button: "Send message",
    sentLead: "Thanks! Your message is with Anita.",
    sentReply: "You'll hear back within [NEEDED: reply time].",
    failed: "We couldn't send your message. It's still in the form. Please try again, or email info@anitaleeconsulting.com directly.",
  },
};
const OFFLINE = "You're offline. Your details are still here. Try again when you're connected.";
const REQUIRED_LEGEND = "Fields marked * are required.";

/**
 * Speaking inquiry and contact forms (docs/design-spec.md 4.5, 5.6, 5.9).
 * Delivered to Anita's inbox by email; nothing is stored on the site. Server
 * validation is the authority (lib/forms/inquiry.ts); errors show inline and
 * in a summary at the top, and focus moves to the summary.
 */
export function InquiryForm({ kind, defaults = {} }: { kind: InquiryKind; defaults?: Record<string, string> }) {
  const [state, action, pending] = useActionState(kind === "speaking" ? submitSpeakingInquiry : submitContactMessage, INITIAL);
  const [offline, setOffline] = useState(false);
  const id = useId();
  const summaryRef = useRef<HTMLDivElement>(null);
  /** Select answers from the last submit (categorical only; never free text) for the analytics event. */
  const sentValues = useRef<Record<string, string>>({});
  const sentRef = useRef<HTMLHeadingElement>(null);
  const copy = COPY[kind];
  const fields = INQUIRY_FIELDS[kind];
  const values = state.values ?? defaults;
  const errorEntries = fields.filter((f) => state.errors[f.name]);

  useEffect(() => {
    if (state.status === "sent") {
      sentRef.current?.focus();
      const values = sentValues.current;
      if (kind === "speaking") track("speaking_inquiry", speakingParams(values));
      else track("contact_submit", { inquiry_type: slug(values.role) });
    } else if (state.status !== "idle") {
      summaryRef.current?.focus();
      track("form_error", { area: kind === "speaking" ? "inquiry" : "contact", error_code: state.status });
    }
  }, [state, kind]);

  if (state.status === "sent") {
    return (
      <div role="status" className="border-t-2 border-teal bg-paper p-6 text-ink">
        <h3 ref={sentRef} tabIndex={-1} className="text-h3 font-semibold focus:outline-none">
          {copy.sentLead}
        </h3>
        {isSlotRenderable(copy.sentReply) && (
          <p className="mt-2">
            <ContentText text={copy.sentReply} />
          </p>
        )}
      </div>
    );
  }

  const alert =
    offline ? OFFLINE : state.status === "blocked" ? state.message : state.status === "error" ? copy.failed : null;
  const fieldId = (name: string) => `${id}-${name}`;

  return (
    <form
      action={action}
      noValidate
      // New key per server answer: inputs remount with the echoed values.
      key={state.values ? JSON.stringify(state.values) : "initial"}
      onSubmit={(e) => {
        if (!navigator.onLine) {
          e.preventDefault();
          setOffline(true);
          summaryRef.current?.focus();
          return;
        }
        setOffline(false);
        const data = new FormData(e.currentTarget);
        sentValues.current = Object.fromEntries(
          fields.filter((f) => f.type === "select").map((f) => [f.name, String(data.get(f.name) ?? "")]),
        );
      }}
      className="inquiry-form"
    >
      <div ref={summaryRef} tabIndex={-1} className="focus:outline-none">
        {errorEntries.length > 0 && (
          <div role="alert" className="mb-8 border-l-2 border-danger bg-white p-5">
            <p className="font-semibold text-danger">
              {errorEntries.length === 1 ? "There's 1 thing to fix:" : `There are ${errorEntries.length} things to fix:`}
            </p>
            <ul className="mt-2 flex flex-col gap-1">
              {errorEntries.map((f) => (
                <li key={f.name}>
                  <a href={`#${fieldId(f.name)}`} className="inline-link">
                    {f.label}: {state.errors[f.name]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        {alert && (
          <FieldError role="alert" className="mb-8 border-l-2 border-danger pl-3">
            <Icon name="error" size={16} className="mt-0.5" />
            <span>{alert}</span>
          </FieldError>
        )}
        {state.status === "not-configured" && (
          <div className="mb-8">
            <Needed>{"Resend and Turnstile keys: the form isn't connected yet"}</Needed>
          </div>
        )}
      </div>

      <p className="text-small text-fg-muted">{REQUIRED_LEGEND}</p>
      <div className="mt-6 grid gap-x-6 gap-y-8 lg:grid-cols-2">
        {fields.map((field) => (
          <Field key={field.name} field={field} id={fieldId(field.name)} value={values[field.name]} error={state.errors[field.name]} helpBelow />
        ))}
        <label className="flex min-h-12 cursor-pointer items-start gap-3 py-3 lg:col-span-2">
          <Checkbox name="marketingConsent" value="yes" defaultChecked={values.marketingConsent === "yes"} className="mt-0.5" />
          <span>{CONSENT_LABEL[kind]}</span>
        </label>
      </div>
      <SpamFields />
      <TurnstileWidget resetKey={state} />
      <div className="mt-8 flex justify-center border-t border-rule pt-8">
        <Button type="submit" size="lg" loading={pending} loadingLabel="Sending…" className="w-full sm:w-auto">
          {copy.button}
        </Button>
      </div>
    </form>
  );
}

/** Dropdown answer → short snake_case value for GA ("Healthcare organization" → "healthcare_organization"). */
function slug(value: string | undefined): string {
  return (value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "unspecified";
}

/** analytics-plan: inquiry_type keynote / workshop / other; org_type healthcare_org / other (from dropdowns only). */
function speakingParams(values: Record<string, string>) {
  const format = values.format ?? "";
  const healthcare = /nurses|physicians|healthcare/i.test(values.audienceType ?? "");
  return {
    inquiry_type: format === "Keynote" ? "keynote" : format === "Workshop" ? "workshop" : "other",
    org_type: healthcare ? "healthcare_org" : "other",
  };
}

function Field({ field, id, value, error, helpBelow = false }: { field: InquiryFieldDef; id: string; value?: string; error?: string; helpBelow?: boolean }) {
  const helpId = field.help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    name: field.name,
    required: field.required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    defaultValue: value ?? "",
    className: "mt-3",
  } as const;

  return (
    <div
      className={field.wide ? "min-w-0 lg:col-span-2" : "min-w-0"}
      data-show-when={field.showWhen ? `${field.showWhen.field}=${field.showWhen.value}` : undefined}
    >
      <Label htmlFor={id}>
        {field.label}
        {field.required && <span aria-hidden="true"> *</span>}
      </Label>
      {field.help && !helpBelow && (
        <FieldHelp id={helpId} className="mt-1">
          {field.help}
        </FieldHelp>
      )}
      {field.type === "select" ? (
        <NativeSelect {...common}>
          <option value="">Choose one</option>
          {field.options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </NativeSelect>
      ) : field.type === "textarea" ? (
        <Textarea {...common} rows={6} maxLength={field.max} className="mt-3 min-h-36" />
      ) : (
        <Input
          {...common}
          type={field.type}
          inputMode={field.type === "email" ? "email" : undefined}
          autoComplete={field.autoComplete}
          maxLength={field.max}
        />
      )}
      {field.help && helpBelow && <FieldHelp id={helpId} className="mt-2">{field.help}</FieldHelp>}
      {error && (
        <FieldError id={errorId} className="mt-2">
          <Icon name="error" size={16} className="mt-0.5" />
          <span>{error}</span>
        </FieldError>
      )}
    </div>
  );
}
