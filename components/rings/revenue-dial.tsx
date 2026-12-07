import { CENTER, circumference, RADIUS, round2, VIEWBOX } from "./geometry";

/** Illustrative split for the EMPTY dial: no numbers, line colour only (4.14, home tools). */
const ILLUSTRATIVE_SPLIT = [0.18, 0.34, 0.2, 0.28];

/**
 * Revenue dial, empty variant (home tools band, /resources rows). The
 * calculator's live result dial is built in phase 4 on the same geometry.
 */
export function RevenueDialEmpty({ size = 120 }: { size?: number }) {
  const c = circumference();
  const gap = 1.5;
  const starts = ILLUSTRATIVE_SPLIT.map((_, i) => ILLUSTRATIVE_SPLIT.slice(0, i).reduce((sum, share) => sum + share, 0));
  return (
    <svg viewBox={VIEWBOX} width={size} height={size} aria-hidden="true" focusable="false" className="ring shrink-0">
      <g fill="none" transform={`rotate(-90 ${CENTER} ${CENTER})`}>
        {ILLUSTRATIVE_SPLIT.map((share, i) => {
          const length = round2(share * c - gap);
          const offset = round2(-((starts[i] ?? 0) * c + gap / 2));
          return (
            <circle
              key={i}
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              className="dial-seg"
              vectorEffect="non-scaling-stroke"
              strokeDasharray={`${length} ${round2(c - length)}`}
              strokeDashoffset={offset}
            />
          );
        })}
      </g>
    </svg>
  );
}
