import { C, CENTER, progressOffset, progressShown, RADIUS, VIEWBOX } from "./geometry";

const SIZES = {
  40: { track: "2px", fill: "4px" },
  72: { track: "2px", fill: "5px" },
  120: { track: "2px", fill: "6px" },
} as const;

/**
 * Course progress 0 to 100 (docs/design-spec.md 2.2). 100 closes the ring and
 * adds the seal's two dots at 3 and 9 o'clock, so "complete" is shown by
 * shape as well as fill. Decorative: the meaning is always in adjacent text.
 */
export function ProgressRing({ value, size = 72 }: { value: number; size?: keyof typeof SIZES }) {
  const shown = progressShown(value);
  const stroke = SIZES[size];
  return (
    <svg
      viewBox={VIEWBOX}
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className="ring shrink-0"
      style={{ "--ring-track-w": stroke.track, "--ring-fill-w": stroke.fill } as React.CSSProperties}
    >
      <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" className="ring-track" vectorEffect="non-scaling-stroke" />
      {shown > 0 && (
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          className="ring-fill"
          vectorEffect="non-scaling-stroke"
          strokeDasharray={`${C} ${C}`}
          strokeDashoffset={progressOffset(shown)}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />
      )}
      {shown === 100 && (
        <>
          <circle cx={8} cy={CENTER} r={4} className="ring-dot" />
          <circle cx={112} cy={CENTER} r={4} className="ring-dot" />
        </>
      )}
    </svg>
  );
}
