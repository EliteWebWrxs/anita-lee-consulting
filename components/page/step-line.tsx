import { ContentText } from "@/components/content/needed";

/**
 * "How it starts" (docs/design-spec.md 5.3 §6): a straight 1.5 px teal line
 * with numbered square nodes (not a ring). Vertical on mobile, horizontal on md+.
 */
export function StepLine({ steps, className }: { steps: { lead: string; text: string }[]; className?: string }) {
  return (
    <ol className={`relative grid gap-8 md:grid-cols-3 md:gap-6 ${className ?? ""}`}>
      <span aria-hidden="true" className="absolute top-0 bottom-0 left-[19px] w-[1.5px] bg-teal md:top-[19px] md:right-0 md:bottom-auto md:left-0 md:h-[1.5px] md:w-auto" />
      {steps.map((step, i) => (
        <li key={step.lead} className="relative flex gap-5 md:flex-col md:gap-5">
          <span aria-hidden="true" className="relative flex h-10 w-10 shrink-0 items-center justify-center bg-teal font-semibold text-white">
            {i + 1}
          </span>
          <p className="max-w-[40ch]">
            <strong className="font-semibold">{step.lead}</strong> <ContentText text={step.text} />
          </p>
        </li>
      ))}
    </ol>
  );
}
