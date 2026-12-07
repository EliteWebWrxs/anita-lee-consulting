"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { ContentText } from "@/components/content/needed";
import { SignupForm } from "@/components/forms/signup-form";
import { RevenueDial } from "@/components/rings/revenue-dial";
import { RingSpinner } from "@/components/rings/ring-spinner";
import { ArrowLink, Button, buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { isRenderable } from "@/lib/content/needed";
import { CALCULATOR } from "@/lib/pages/calculator";
import { track } from "@/lib/analytics/events";
import { CALCULATOR_ID, FIXED_COST_KEYS, LIMITS, type Adjustment, type CalculatorResult, type ValidationError } from "@/lib/tools/medspa-calculator";
import { runCalculator, type CalculatorState } from "./calculator-actions";
import { FieldError, FieldHelp, Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Alert } from "@/components/ui/alert";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const money = (cents: number) => usd.format(cents / 100);
const pct = (value: number | null) => (value === null ? "–" : `${value}%`);
const count = new Intl.NumberFormat("en-US");

/** Form field id for a validation path (form names differ for provider pay). */
function fieldId(path: string): string {
  const name = path.replace("providerCompensation.percentOfServiceRevenue", "compensation.percent").replace("providerCompensation.", "compensation.");
  return `calc-${name.replace(/\./g, "-")}`;
}

/** Human label for a validation path, for the error summary and adjustment notices. */
function fieldLabel(path: string): string {
  const svc = /^services\.(\d+)\.(\w+)$/.exec(path);
  if (svc) {
    const n = Number(svc[1]) + 1;
    const part = svc[2] === "price" ? CALCULATOR.services.price : svc[2] === "monthlyVolume" ? CALCULATOR.services.volume : CALCULATOR.services.cost;
    return `Service ${n}: ${part}`;
  }
  if (path.startsWith("fixedCosts.")) return CALCULATOR.fixed.labels[path.slice(11) as keyof typeof CALCULATOR.fixed.labels] ?? path;
  if (path === "providerCompensation.hourlyRate") return CALCULATOR.provider.hourlyRate;
  if (path === "providerCompensation.hoursPerMonth") return CALCULATOR.provider.hours;
  if (path === "providerCompensation.percentOfServiceRevenue") return CALCULATOR.provider.percentField;
  if (path === "paymentProcessingPercent") return CALCULATOR.processing.label;
  return CALCULATOR.provider.heading;
}

function errorMessage(error: ValidationError): string {
  if (error.code === "too-many-services") return CALCULATOR.messages.tooMany;
  if (error.code === "unknown-compensation-model") return CALCULATOR.messages.model;
  return CALCULATOR.messages.invalidNumber;
}

function adjustmentMessage(a: Adjustment): string {
  if (a.code === "clamped-to-min") return CALCULATOR.messages.negative;
  if (a.code === "clamped-to-max") return CALCULATOR.messages.overCap(count.format(a.to));
  return CALCULATOR.messages.rounded(fieldLabel(a.path).toLowerCase(), count.format(a.to));
}

let nextRowId = 1;

/**
 * MedSpa profit calculator (docs/design-spec.md 4.14). Server-side validation
 * and maths (lib/tools/medspa-calculator); nothing is stored or sent. Works
 * without JS as a plain form (one service). With JS the form isn't reset
 * after a run, so numbers stay put while the member tweaks them.
 * analytics: calculator_complete with result_band only (never the typed numbers).
 */
export function MedspaCalculator() {
  const [state, action, pending] = useActionState<CalculatorState, FormData>(runCalculator, { status: "idle" });
  const [rows, setRows] = useState<number[]>([0]);
  const [names, setNames] = useState<Record<number, string>>({});
  const [cleared, setCleared] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const shown: CalculatorState = cleared ? { status: "idle" } : state;
  const errors = shown.status === "invalid" ? shown.errors : [];
  const errorFor = (path: string) => errors.find((e) => e.path === path);

  useEffect(() => {
    if (state.status === "done") track("calculator_complete", { calculator_id: CALCULATOR_ID, result_band: state.result.resultBand });
    if (state.status === "done") {
      if (window.matchMedia("(max-width: 63.99rem)").matches) resultRef.current?.scrollIntoView({ block: "start" });
      resultRef.current?.focus({ preventScroll: true });
    } else if (state.status === "invalid") summaryRef.current?.focus();
  }, [state]);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCleared(false);
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  const clearAll = () => {
    if (!window.confirm(CALCULATOR.resetConfirm)) return;
    formRef.current?.reset();
    setRows([nextRowId++]);
    setNames({});
    setCleared(true);
  };

  const result = shown.status === "done" ? shown.result : null;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      <form ref={formRef} action={action} onSubmit={submit} noValidate className="min-w-0 lg:col-span-7">
        <input type="hidden" name="serviceCount" value={rows.length} />

        <div ref={summaryRef} tabIndex={-1} className="focus:outline-none">
          {errors.length > 0 && (
            <div role="alert" className="mb-8 border-l-2 border-danger bg-white p-5">
              <ul className="flex flex-col gap-1">
                {errors.map((error) => (
                  <li key={`${error.path}-${error.code}`}>
                    <a href={`#${fieldId(error.path)}`} className="inline-link">
                      {fieldLabel(error.path)}: {errorMessage(error)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="border border-line bg-white p-5 sm:p-8">
          <fieldset className="min-w-0">
            <legend className="font-serif text-h3 font-semibold">{CALCULATOR.services.heading}</legend>
            <FieldHelp className="mt-1">{CALCULATOR.services.help}</FieldHelp>
            <div className="mt-5 flex flex-col gap-4">
              {rows.map((rowId, i) => {
                const label = names[rowId]?.trim() || `Service ${i + 1}`;
                const serviceResult = result?.services[i];
                return (
                  <fieldset key={rowId} className="min-w-0 border border-line bg-paper/60 p-4 sm:p-5">
                    <legend className="sr-only">{`Service ${i + 1}`}</legend>
                    <p aria-hidden="true" className="mb-4 text-small font-semibold text-teal">{`Service ${i + 1}`}</p>
                    <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-end sm:gap-3">
                      <div className="w-full min-w-0 flex-1">
                        <Label htmlFor={`calc-services-${i}-name`}>
                          {CALCULATOR.services.name}
                        </Label>
                        <Input
                          id={`calc-services-${i}-name`}
                          name={`services.${i}.name`}
                          maxLength={LIMITS.maxServiceNameLength}
                          placeholder={CALCULATOR.services.namePlaceholder}
                          onChange={(e) => {
                            const value = e.currentTarget.value;
                            setNames((n) => ({ ...n, [rowId]: value }));
                          }}
                          className="mt-2"
                        />
                      </div>
                      {rows.length > 1 && (
                        <button
                          type="button"
                          aria-label={CALCULATOR.services.removeLabel(label)}
                          onClick={() => setRows((r) => r.filter((id) => id !== rowId))}
                          className={buttonClass({ variant: "text", className: "shrink-0 whitespace-nowrap" })}
                        >
                          {CALCULATOR.services.remove}
                        </button>
                      )}
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                      <NumberField path={`services.${i}.price`} name={`services.${i}.price`} label={CALCULATOR.services.price} help={CALCULATOR.services.priceHelp} money error={errorFor(`services.${i}.price`)} />
                      <NumberField path={`services.${i}.monthlyVolume`} name={`services.${i}.monthlyVolume`} label={CALCULATOR.services.volume} help={CALCULATOR.services.volumeHelp} whole error={errorFor(`services.${i}.monthlyVolume`)} />
                      <NumberField path={`services.${i}.consumableCost`} name={`services.${i}.consumableCost`} label={CALCULATOR.services.cost} help={CALCULATOR.services.costHelp} money error={errorFor(`services.${i}.consumableCost`)} />
                    </div>
                    {serviceResult && (
                      <p className="mt-3 text-small text-fg-muted">
                        {CALCULATOR.services.rowResult(money(serviceResult.revenueCents), money(serviceResult.grossProfitCents), pct(serviceResult.grossMarginPercent))}
                      </p>
                    )}
                  </fieldset>
                );
              })}
            </div>
            {rows.length >= LIMITS.maxServices ? (
              <p className="mt-4 text-small">{CALCULATOR.services.limit}</p>
            ) : (
              <Button variant="secondary" onClick={() => setRows((r) => [...r, nextRowId++])} className="mt-4">
                <Icon name="plus" size={18} />
                {CALCULATOR.services.add}
              </Button>
            )}
          </fieldset>
        </div>

        <div className="mt-6 border border-line bg-white p-5 sm:p-8">
          <fieldset className="calc-provider min-w-0">
            <legend className="font-serif text-h3 font-semibold">{CALCULATOR.provider.heading}</legend>
            {errorFor("providerCompensation.model") && <InlineError id="calc-compensation-model-error" text={CALCULATOR.messages.model} />}
            <div className="mt-5 flex flex-col gap-3">
              {(
                [
                  ["none", CALCULATOR.provider.none],
                  ["hourly", CALCULATOR.provider.hourly],
                  ["percent", CALCULATOR.provider.percent],
                ] as const
              ).map(([value, label]) => (
                <label key={value} className="flex min-h-14 cursor-pointer items-start gap-3 border border-input bg-paper/50 p-4 text-ui leading-relaxed hover:border-teal has-checked:border-teal has-checked:bg-mist has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal">
                  <input type="radio" name="compensation.model" value={value} defaultChecked={value === "none"} className="mt-0.5 size-5 shrink-0 accent-teal" />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <div data-show-for="hourly" className="mt-4 grid gap-4 md:grid-cols-2">
              <NumberField path="providerCompensation.hourlyRate" name="compensation.hourlyRate" label={CALCULATOR.provider.hourlyRate} money error={errorFor("providerCompensation.hourlyRate")} />
              <NumberField path="providerCompensation.hoursPerMonth" name="compensation.hoursPerMonth" label={CALCULATOR.provider.hours} help={CALCULATOR.provider.hoursHelp} whole error={errorFor("providerCompensation.hoursPerMonth")} />
            </div>
            <div data-show-for="percent" className="mt-5 max-w-[24rem]">
              <NumberField path="providerCompensation.percentOfServiceRevenue" name="compensation.percent" label={CALCULATOR.provider.percentField} help={CALCULATOR.provider.percentHelp} error={errorFor("providerCompensation.percentOfServiceRevenue")} />
            </div>
          </fieldset>
        </div>

        <div className="mt-6 border border-line bg-white p-5 sm:p-8">
          <fieldset className="min-w-0">
            <legend className="font-serif text-h3 font-semibold">{CALCULATOR.fixed.heading}</legend>
            <FieldHelp className="mt-1">{CALCULATOR.fixed.help}</FieldHelp>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {FIXED_COST_KEYS.map((key) => (
                <NumberField
                  key={key}
                  path={`fixedCosts.${key}`}
                  name={`fixedCosts.${key}`}
                  label={CALCULATOR.fixed.labels[key]}
                  help={key === "medicalDirectorFee" ? CALCULATOR.fixed.medicalDirectorHelp : undefined}
                  money
                  error={errorFor(`fixedCosts.${key}`)}
                />
              ))}
            </div>
          </fieldset>
        </div>

        <div className="mt-6 border border-line bg-white p-5 sm:p-8">
          <fieldset className="min-w-0">
            <legend className="font-serif text-h3 font-semibold">{CALCULATOR.processing.heading}</legend>
            <div className="mt-5 max-w-[24rem]">
              <NumberField path="paymentProcessingPercent" name="paymentProcessingPercent" label={CALCULATOR.processing.label} help={CALCULATOR.processing.help} error={errorFor("paymentProcessingPercent")} />
            </div>
          </fieldset>
        </div>

        <div className="mt-6 flex flex-col items-center gap-4 border border-line bg-white p-5 sm:flex-row sm:gap-6 sm:p-6">
          <Button type="submit" size="lg" loading={pending} loadingLabel={CALCULATOR.calculating} className="w-full sm:flex-1">
            {CALCULATOR.calculate}
          </Button>
          <button type="button" onClick={clearAll} className={buttonClass({ variant: "text", className: "shrink-0 whitespace-nowrap" })}>
            {CALCULATOR.reset}
          </button>
        </div>
      </form>

      <div className={`min-w-0 lg:col-span-5 ${result ? "" : "lg:sticky lg:top-6"}`}>
        <section aria-labelledby="calc-result" className={`min-w-0 border border-line bg-white p-5 sm:p-6 ${pending ? "opacity-60" : ""}`}>
          <h2 id="calc-result" ref={resultRef} tabIndex={-1} className="scroll-mt-8 border-b border-line pb-4 text-h3 font-semibold focus:outline-none">
            {CALCULATOR.result.heading}
          </h2>
          <div aria-live="polite" className="mt-6">
            {pending && (
              <p className="mb-4 flex items-center gap-2 text-small">
                <RingSpinner size={16} />
                {CALCULATOR.calculating}
              </p>
            )}
            {result ? (
              <ResultView result={result} adjustments={shown.status === "done" ? shown.adjustments : []} />
            ) : (
              <div className="flex flex-col items-center gap-5 py-4 text-center">
                <RevenueDial parts={null} size={192} />
                <p className="max-w-[30ch] text-ui leading-relaxed text-fg-muted">{CALCULATOR.result.idle}</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function NumberField({
  path,
  name,
  label,
  help,
  money: isMoney = false,
  whole = false,
  error,
}: {
  path: string;
  name: string;
  label: string;
  help?: string;
  money?: boolean;
  whole?: boolean;
  error?: ValidationError;
}) {
  const id = fieldId(path);
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="flex min-w-0 flex-col">
      <Label htmlFor={id} className="sm:min-h-10">
        {label}
      </Label>
      <div className="relative mt-2">
        {isMoney && (
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-4 flex h-14 items-center text-fg-muted">
            $
          </span>
        )}
        <Input
          id={id}
          name={name}
          inputMode={whole ? "numeric" : "decimal"}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={[helpId, errorId].filter(Boolean).join(" ") || undefined}
          className={cn("tabular-nums", isMoney && "pl-8")}
        />
      </div>
      {help && <FieldHelp id={helpId} className="mt-2">{help}</FieldHelp>}
      {error && <InlineError id={errorId ?? ""} text={errorMessage(error)} />}
    </div>
  );
}

function InlineError({ id, text }: { id: string; text: string }) {
  return (
    <FieldError id={id} className="mt-2">
      <Icon name="error" size={16} className="mt-0.5" />
      <span>{text}</span>
    </FieldError>
  );
}

function bandText(template: string, result: CalculatorResult): string {
  return template.replace("{amount}", money(Math.abs(result.estimatedMonthlyProfitCents))).replace("{margin}", String(result.profitMarginPercent ?? 0));
}

function ResultView({ result, adjustments }: { result: CalculatorResult; adjustments: Adjustment[] }) {
  const loss = result.estimatedMonthlyProfitCents < 0;
  const noRevenue = result.resultBand === "no-revenue";
  const band = CALCULATOR.bands[result.resultBand];
  const R = CALCULATOR.result;
  const parts = noRevenue
    ? null
    : {
        revenue: result.monthlyRevenueCents,
        product: result.cogsCents,
        provider: result.providerCostCents,
        other: result.paymentProcessingCents + result.fixedCostsCents,
        profit: result.estimatedMonthlyProfitCents,
      };

  return (
    <div>
      {adjustments.length > 0 && (
        <Alert className="mb-6">
          <Icon name="info" className="mt-0.5 shrink-0" />
          <ul className="flex flex-col gap-1 text-small">
            {adjustments.map((a) => (
              <li key={`${a.path}-${a.code}`}>
                {fieldLabel(a.path)}: {adjustmentMessage(a)}
              </li>
            ))}
          </ul>
        </Alert>
      )}

      <div className="flex flex-col items-center gap-5 text-center">
        <div className="relative">
          <RevenueDial key={JSON.stringify(parts)} parts={parts} size={192} />
          {!noRevenue && (
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center px-10 text-center font-serif text-h3 font-semibold">
              {loss ? <span className="text-small font-sans">{R.costsExceed}</span> : pct(result.profitMarginPercent)}
            </span>
          )}
        </div>
        {!noRevenue && (
          <div>
            <p className="text-eyebrow font-semibold tracking-[0.06em] text-brass-ink uppercase">{R.estimate}</p>
            <p className="mt-1 font-semibold">{loss ? R.loss : R.profit}</p>
            <p className={`mt-2 font-serif text-[clamp(2rem,4vw,3rem)] leading-tight font-semibold tabular-nums ${loss ? "text-danger" : "text-teal"}`}>
              {loss ? "−" : ""}
              {money(Math.abs(result.estimatedMonthlyProfitCents))}
            </p>
            <p className="mt-2 text-ui tabular-nums text-fg-muted">
              {R.margin}: {pct(result.profitMarginPercent)}
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 border-y border-line py-5 text-ui leading-relaxed">
        <p className="font-semibold">{bandText(band.lead, result)}</p>
        <p className="mt-2">{band.body}</p>
        {isRenderable(CALCULATOR.bandsNeeded) && (
          <div className="mt-3">
            <ContentText text={CALCULATOR.bandsNeeded} />
          </div>
        )}
      </div>

      {!noRevenue && (
        <>
          <dl className="mt-8 border-t border-line">
            <Row label={R.revenue} value={money(result.monthlyRevenueCents)} />
            <Row label={R.cogs} value={money(result.cogsCents)} />
            <Row label={R.gross(pct(result.grossMarginPercent))} value={money(result.grossProfitCents)} />
            <Row label={R.provider} value={money(result.providerCostCents)} />
            <Row label={R.processing} value={money(result.paymentProcessingCents)} />
            <Row label={R.contribution} value={money(result.contributionMarginCents)} />
            <Row label={R.fixed} value={money(result.fixedCostsCents)} />
            <Row label={loss ? R.loss : R.profit} value={`${loss ? "−" : ""}${money(Math.abs(result.estimatedMonthlyProfitCents))}`} strong />
          </dl>
          <details className="group mt-2 border-b border-line">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-ui leading-relaxed font-semibold [&::-webkit-details-marker]:hidden">
              {R.fixedToggle}
              <span aria-hidden="true" className="transition-transform duration-200 ease-standard group-open:rotate-45 motion-reduce:transition-none">
                <Icon name="plus" size={18} />
              </span>
            </summary>
            <dl className="pb-3">
              {FIXED_COST_KEYS.map((key) => (
                <Row key={key} label={CALCULATOR.fixed.labels[key]} value={money(result.fixedCostBreakdownCents[key])} />
              ))}
            </dl>
          </details>
          <BreakEvenText result={result} />
        </>
      )}

      {result.services.length > 1 && (
        <div role="region" aria-label={R.byServiceRegion} tabIndex={0} className="mt-8 max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-teal">
          <table className="w-full min-w-[480px] border-collapse text-small tabular-nums">
            <caption className="mb-2 text-left font-semibold">{R.byService}</caption>
            <thead>
              <tr className="border-b border-line text-left">
                <th scope="col" className="sticky left-0 bg-white py-2 pr-4">
                  {R.service}
                </th>
                <th scope="col" className="py-2 pr-4 text-right">
                  {R.revenue}
                </th>
                <th scope="col" className="py-2 pr-4 text-right">
                  Gross profit
                </th>
                <th scope="col" className="py-2 text-right">
                  Margin
                </th>
              </tr>
            </thead>
            <tbody>
              {result.services.map((service) => (
                <tr key={service.id} className="border-b border-line">
                  <th scope="row" className="sticky left-0 bg-white py-2 pr-4 text-left font-normal">
                    {service.name}
                  </th>
                  <td className="py-2 pr-4 text-right">{money(service.revenueCents)}</td>
                  <td className="py-2 pr-4 text-right">{money(service.grossProfitCents)}</td>
                  <td className="py-2 text-right">{pct(service.grossMarginPercent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <details className="group mt-8 border-y border-line">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-ui leading-relaxed font-semibold [&::-webkit-details-marker]:hidden">
          {CALCULATOR.how.heading}
          <span aria-hidden="true" className="transition-transform duration-200 ease-standard group-open:rotate-45 motion-reduce:transition-none">
            <Icon name="plus" size={18} />
          </span>
        </summary>
        <ul className="flex list-disc flex-col gap-2 pb-4 pl-5">
          {CALCULATOR.how.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {isRenderable(CALCULATOR.how.needed) && (
          <div className="pb-4">
            <ContentText text={CALCULATOR.how.needed} />
          </div>
        )}
      </details>

      <div className="mt-8 border-t-2 border-teal pt-6">
        <h3 className="text-h3 font-semibold">{CALCULATOR.capture.heading}</h3>
        <p className="mt-3 mb-5 text-small text-fg-muted">{CALCULATOR.capture.body}</p>
        {isRenderable(CALCULATOR.capture.needed) && (
          <div className="mb-4">
            <ContentText text={CALCULATOR.capture.needed} />
          </div>
        )}
        <SignupForm formLocation="calculator_result" leadSource="calculator" headingLevel={3} buttonLabel={CALCULATOR.capture.button} />
      </div>

      <div data-tone="dark" className="mt-8 p-5 sm:p-6">
        <h3 className="text-h3 font-semibold text-paper">{CALCULATOR.next.heading}</h3>
        <p className="mt-3 text-fog">{CALCULATOR.next.body}</p>
        <a href={CALCULATOR.next.primary.href} className={buttonClass({ className: "mt-6 w-full" })}>
          {CALCULATOR.next.primary.label}
        </a>
        <div className="mt-4">
          <ArrowLink href={CALCULATOR.next.secondary.href}>{CALCULATOR.next.secondary.label}</ArrowLink>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex min-h-12 items-start justify-between gap-4 border-b border-line py-3 text-ui leading-relaxed ${strong ? "font-semibold text-teal" : ""}`}>
      <dt className="min-w-0">{label}</dt>
      <dd className="shrink-0 text-right tabular-nums">{value}</dd>
    </div>
  );
}

function BreakEvenText({ result }: { result: CalculatorResult }) {
  const B = CALCULATOR.breakEven;
  const be = result.breakEven;
  let body: React.ReactNode;
  if (be.kind === "no-volume") body = <p>{B.noVolume}</p>;
  else if (be.kind === "not-reachable")
    body = (
      <p>
        <strong>{B.notReachableLead}</strong> {B.notReachable}
      </p>
    );
  else if (result.fixedCostsCents === 0) body = <p>{B.noFixed}</p>;
  else {
    const text = B.computed(count.format(be.servicesPerMonth), money(be.revenueCents));
    const diff = be.currentServicesPerMonth - be.servicesPerMonth;
    body = (
      <>
        <p>
          <strong>{text.lead}</strong>
          {text.tail}
        </p>
        <p className="mt-2">
          {diff >= 0
            ? B.above(count.format(be.currentServicesPerMonth), count.format(diff))
            : B.below(count.format(be.currentServicesPerMonth), count.format(-diff))}
        </p>
      </>
    );
  }
  return (
    <div className="mt-6 border-l-2 border-teal bg-mist p-4 text-ui leading-relaxed">
      <h3 className="font-semibold">{CALCULATOR.result.breakEven}</h3>
      <div className="mt-2">{body}</div>
    </div>
  );
}

/** Disclaimer at full contrast, small size (4.14). The review marker shows only in development. */
export function CalculatorDisclaimer({ className }: { className?: string }) {
  return (
    <p className={`text-small ${className ?? ""}`}>
      {isRenderable(CALCULATOR.disclaimer.needed) && (
        <>
          <ContentText text={CALCULATOR.disclaimer.needed} />{" "}
        </>
      )}
      <strong>{CALCULATOR.disclaimer.lead}</strong> {CALCULATOR.disclaimer.body}
    </p>
  );
}
