import { CENTER, circumference, RADIUS, round2, VIEWBOX } from "./geometry";

/** Loading = progress (2.8): a 90 degree arc rotating 800 ms; static under reduced motion. */
export function RingSpinner({ size = 16 }: { size?: number }) {
  const c = circumference();
  const arc = round2(c / 4);
  return (
    <svg viewBox={VIEWBOX} width={size} height={size} aria-hidden="true" focusable="false" className="ring ring-spinner shrink-0">
      <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2px" vectorEffect="non-scaling-stroke" />
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5px"
        vectorEffect="non-scaling-stroke"
        strokeDasharray={`${arc} ${round2(c - arc)}`}
      />
    </svg>
  );
}
