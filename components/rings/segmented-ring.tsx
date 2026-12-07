import { CENTER, RADIUS, segments, VIEWBOX } from "./geometry";

export type SegmentState = "done" | "current" | "todo";

/**
 * Segmented ring (2.3): quiz progress (n = 11) and the Align / Build /
 * Create arcs (n = 3, start -210 degrees). Decorative (aria-hidden).
 */
export function SegmentedRing({
  n,
  done = 0,
  current,
  size = 96,
  startAngle = -90,
  className,
}: {
  n: number;
  done?: number;
  /** Index of the current segment (0-based), shown at 45% opacity. */
  current?: number;
  size?: number;
  startAngle?: number;
  className?: string;
}) {
  return (
    <svg viewBox={VIEWBOX} width={size} height={size} aria-hidden="true" focusable="false" className={`ring shrink-0 ${className ?? ""}`}>
      <g fill="none" transform={`rotate(${startAngle} ${CENTER} ${CENTER})`}>
        {segments(n).map((s) => {
          const state: SegmentState = s.index < done ? "done" : s.index === current ? "current" : "todo";
          return (
            <circle
              key={s.index}
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              className={`ring-seg-${state}`}
              vectorEffect="non-scaling-stroke"
              strokeDasharray={`${s.length} ${s.gapLength}`}
              strokeDashoffset={s.offset}
            />
          );
        })}
      </g>
    </svg>
  );
}
