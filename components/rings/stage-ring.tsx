import { ABC_ARCS, labelPosition, pointAt, VIEWBOX } from "./geometry";
import { SegmentedRing } from "./segmented-ring";

/** Stage dot positions as a share of the circle, clockwise from the −210° start (design-spec 4.15). */
const STAGE_POSITION = { exploring: 0.08, planning: 0.25, launching: 0.5, scaling: 0.83 } as const;
const START = -210;

/**
 * The ABC 3-arc ring with a teal dot at the quiz stage (4.15). The arc
 * labels are HTML; the SVG is decorative and the stage is in the heading.
 */
export function StageRing({ stage, labels, size = 160 }: { stage: keyof typeof STAGE_POSITION; labels: Record<(typeof ABC_ARCS)[number]["key"], string>; size?: number }) {
  const dot = pointAt(START + STAGE_POSITION[stage] * 360);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <SegmentedRing n={3} size={size} startAngle={START} />
      <svg viewBox={VIEWBOX} width={size} height={size} aria-hidden="true" focusable="false" className="absolute inset-0">
        <circle cx={dot.x} cy={dot.y} r={7} fill="var(--color-teal)" />
      </svg>
      {ABC_ARCS.map((arc) => (
        <span key={arc.key} aria-hidden="true" className="arc-label absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap" style={labelPosition(arc.angle, 34)}>
          {labels[arc.key]}
        </span>
      ))}
    </div>
  );
}
