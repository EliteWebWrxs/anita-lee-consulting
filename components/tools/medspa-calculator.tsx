"use client";

import { SignupForm } from "@/components/forms/signup-form";
import { useActionState, useState } from "react";
import { FIXED_COST_KEYS, LIMITS, type CalculatorResult, type FixedCostKey } from "@/lib/tools/medspa-calculator";
import { runCalculator, type CalculatorState } from "./calculator-actions";

const FIXED_COST_LABELS: Record<FixedCostKey, string> = {
  rent: "Rent",
  medicalDirectorFee: "Medical director fee",
  insurance: "Insurance",
  software: "Software",
  marketing: "Marketing",
  other: "Other fixed costs",
  loanPayment: "Loan or financing payment",
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (cents: number) => usd.format(cents / 100);
const percent = (value: number | null) => (value === null ? "n/a" : `${value}%`);

/**
 * MedSpa profit calculator: plain form, server-side validation and
 * calculation (lib/tools/medspa-calculator). Client component only to add
 * service rows and show the result without a page reload.
 */
export function MedspaCalculator() {
  const [state, action, pending] = useActionState<CalculatorState, FormData>(runCalculator, { status: "idle" });
  const [rows, setRows] = useState(1);

  return (
    <>
      <form action={action}>
        <input type="hidden" name="serviceCount" value={rows} />
        <fieldset>
          <legend>Services you sell each month</legend>
          {Array.from({ length: rows }, (_, i) => (
            <fieldset key={i}>
              <legend>Service {i + 1}</legend>
              <p>
                <label htmlFor={`svc-${i}-name`}>Name</label>
                <input id={`svc-${i}-name`} name={`services.${i}.name`} maxLength={LIMITS.maxServiceNameLength} />
              </p>
              <p>
                <label htmlFor={`svc-${i}-price`}>Price per service ($)</label>
                <input id={`svc-${i}-price`} name={`services.${i}.price`} inputMode="decimal" />
              </p>
              <p>
                <label htmlFor={`svc-${i}-volume`}>Number sold per month</label>
                <input id={`svc-${i}-volume`} name={`services.${i}.monthlyVolume`} inputMode="numeric" />
              </p>
              <p>
                <label htmlFor={`svc-${i}-cost`}>Product cost per service ($)</label>
                <input id={`svc-${i}-cost`} name={`services.${i}.consumableCost`} inputMode="decimal" />
              </p>
            </fieldset>
          ))}
          <p>
            <button type="button" onClick={() => setRows((n) => Math.min(n + 1, LIMITS.maxServices))} disabled={rows >= LIMITS.maxServices}>
              Add a service
            </button>{" "}
            <button type="button" onClick={() => setRows((n) => Math.max(n - 1, 1))} disabled={rows <= 1}>
              Remove last service
            </button>
          </p>
        </fieldset>

        <fieldset>
          <legend>How providers are paid</legend>
          <p>
            <input type="radio" id="comp-none" name="compensation.model" value="none" defaultChecked />
            <label htmlFor="comp-none">I do the services myself (no provider pay)</label>
          </p>
          <p>
            <input type="radio" id="comp-hourly" name="compensation.model" value="hourly" />
            <label htmlFor="comp-hourly">Hourly</label>
          </p>
          <p>
            <label htmlFor="comp-rate">Hourly rate ($)</label>
            <input id="comp-rate" name="compensation.hourlyRate" inputMode="decimal" />
            <label htmlFor="comp-hours">Hours per month</label>
            <input id="comp-hours" name="compensation.hoursPerMonth" inputMode="numeric" />
          </p>
          <p>
            <input type="radio" id="comp-percent" name="compensation.model" value="percent" />
            <label htmlFor="comp-percent">Percent of service revenue</label>
          </p>
          <p>
            <label htmlFor="comp-pct">Percent (%)</label>
            <input id="comp-pct" name="compensation.percent" inputMode="decimal" />
          </p>
        </fieldset>

        <fieldset>
          <legend>Fixed monthly costs ($)</legend>
          {FIXED_COST_KEYS.map((key) => (
            <p key={key}>
              <label htmlFor={`fixed-${key}`}>{FIXED_COST_LABELS[key]}</label>
              <input id={`fixed-${key}`} name={`fixedCosts.${key}`} inputMode="decimal" />
            </p>
          ))}
        </fieldset>

        <p>
          <label htmlFor="processing">Card processing (% of revenue)</label>
          <input id="processing" name="paymentProcessingPercent" inputMode="decimal" />
        </p>

        <button type="submit" disabled={pending}>
          {pending ? "Calculating…" : "Estimate my monthly profit"}
        </button>
      </form>

      <section aria-labelledby="calc-result" aria-live="polite">
        <h2 id="calc-result">Your estimate</h2>
        {state.status === "idle" && <p>Enter your numbers and select “Estimate my monthly profit”.</p>}
        {state.status === "invalid" && (
          <ul>
            {state.errors.map((error) => (
              <li key={`${error.path}-${error.code}`}>
                {error.path || "Form"}: {error.message}
              </li>
            ))}
          </ul>
        )}
        {state.status === "done" && (
          <>
            <CalculatorResultView result={state.result} adjusted={state.adjustments.length} />
            {/* Optional email capture. The numbers are NOT sent anywhere. */}
            <SignupForm formLocation="calculator_result" leadSource="calculator" heading="Want tips on improving these numbers?" buttonLabel="Email me" />
          </>
        )}
      </section>
    </>
  );
}

function CalculatorResultView({ result, adjusted }: { result: CalculatorResult; adjusted: number }) {
  // analytics: `calculator_complete` with `result_band` only (never typed numbers) fires here.
  return (
    <>
      {adjusted > 0 && <p>{adjusted} value(s) were outside the allowed range and were adjusted.</p>}
      <dl>
        <dt>Monthly revenue</dt>
        <dd>{money(result.monthlyRevenueCents)}</dd>
        <dt>Product and consumable costs</dt>
        <dd>{money(result.cogsCents)}</dd>
        <dt>Gross profit</dt>
        <dd>
          {money(result.grossProfitCents)} ({percent(result.grossMarginPercent)})
        </dd>
        <dt>Provider pay</dt>
        <dd>{money(result.providerCostCents)}</dd>
        <dt>Card processing</dt>
        <dd>{money(result.paymentProcessingCents)}</dd>
        <dt>Fixed costs</dt>
        <dd>{money(result.fixedCostsCents)}</dd>
        <dt>Estimated monthly profit (loss)</dt>
        <dd>
          {money(result.estimatedMonthlyProfitCents)} ({percent(result.profitMarginPercent)})
        </dd>
        <dt>Break-even</dt>
        <dd>
          {result.breakEven.kind === "computed" &&
            `About ${result.breakEven.servicesPerMonth} services a month (${money(result.breakEven.revenueCents)} revenue) at your current mix; you entered ${result.breakEven.currentServicesPerMonth}.`}
          {result.breakEven.kind === "no-volume" && "Enter monthly volumes to estimate break-even."}
          {result.breakEven.kind === "not-reachable" &&
            "Not reachable at these prices: each service costs at least as much as it brings in."}
        </dd>
      </dl>
      {result.services.length > 1 && (
        <table>
          <caption>By service</caption>
          <thead>
            <tr>
              <th scope="col">Service</th>
              <th scope="col">Revenue</th>
              <th scope="col">Gross profit</th>
              <th scope="col">Gross margin</th>
            </tr>
          </thead>
          <tbody>
            {result.services.map((service) => (
              <tr key={service.id}>
                <th scope="row">{service.name}</th>
                <td>{money(service.revenueCents)}</td>
                <td>{money(service.grossProfitCents)}</td>
                <td>{percent(service.grossMarginPercent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p>{result.disclaimer}</p>
    </>
  );
}
