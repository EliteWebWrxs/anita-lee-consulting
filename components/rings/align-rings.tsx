import { ABC_ARCS, CENTER, circumference, labelPosition, round2, VIEWBOX } from "./geometry";

const ARC_R = 48;
const ARC_START = -210;

/** The three ABC arcs on r = 48 (n = 3, g = 3): L = C/3 - 3. */
function abcArcs() {
  const c = circumference(ARC_R);
  const g = 3;
  const step = c / 3;
  const length = round2(step - g);
  return ABC_ARCS.map((arc, i) => ({
    key: arc.key,
    dasharray: `${length} ${round2(c - length)}`,
    offset: round2(-(i * step + g / 2)),
  }));
}

/**
 * The alignment (2.5): three tilted rings become the seal frame. Server
 * HTML is the aligned final state; CSS adds the scroll-driven tilt where
 * allowed (globals.css). Wrap in <InView> for the IO fallback and in
 * <AbcPath> for the arc highlight. The labels repeat the path list below,
 * so the whole figure is hidden from assistive tech.
 */
export function AlignRings({ labels }: { labels: Record<(typeof ABC_ARCS)[number]["key"], string> }) {
  return (
    <div className="align mx-auto w-full max-w-[280px] lg:max-w-[360px]" aria-hidden="true">
      <svg viewBox={VIEWBOX} className="align-l1" focusable="false">
        <circle cx={CENTER} cy={CENTER} r={56} fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg viewBox={VIEWBOX} className="align-l2" focusable="false">
        <g fill="none" transform={`rotate(${ARC_START} ${CENTER} ${CENTER})`}>
          {abcArcs().map((arc) => (
            <circle
              key={arc.key}
              cx={CENTER}
              cy={CENTER}
              r={ARC_R}
              className={`arc-${arc.key}`}
              vectorEffect="non-scaling-stroke"
              strokeDasharray={arc.dasharray}
              strokeDashoffset={arc.offset}
            />
          ))}
        </g>
      </svg>
      <svg viewBox={VIEWBOX} className="align-l3" focusable="false">
        <circle cx={CENTER} cy={CENTER} r={40} fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg viewBox={VIEWBOX} className="align-seal" focusable="false">
        <circle cx={12} cy={CENTER} r={3} />
        <circle cx={108} cy={CENTER} r={3} />
      </svg>
      {ABC_ARCS.map((arc) => (
        <span key={arc.key} className="align-label arc-label" style={labelPosition(arc.angle, 70)}>
          {labels[arc.key]}
        </span>
      ))}
    </div>
  );
}
