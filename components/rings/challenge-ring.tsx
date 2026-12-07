import { C, CENTER, challengeFill, challengePoints, progressOffset, RADIUS, VIEWBOX } from "./geometry";

/**
 * Five days as five points on a ring (2.4). The server renders the final
 * state (all reached, ring closed to 100%: the "full circle"). Motion is CSS
 * on top, driven by `data-motion` / `data-inview` from <InView>.
 */
export function ChallengeRing({ reached = 5, closed = true, size = 240 }: { reached?: number; closed?: boolean; size?: number }) {
  const fill = closed && reached >= 5 ? 100 : challengeFill(reached);
  return (
    <svg
      viewBox={VIEWBOX}
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className="ring challenge-ring h-auto w-full"
      style={{ "--ring-c": `${C}` } as React.CSSProperties}
    >
      <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" className="ring-track" vectorEffect="non-scaling-stroke" />
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        fill="none"
        className="ring-fill"
        vectorEffect="non-scaling-stroke"
        strokeDasharray={`${C} ${C}`}
        strokeDashoffset={progressOffset(fill)}
        transform={`rotate(-90 ${CENTER} ${CENTER})`}
      />
      {challengePoints().map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={6}
          className="challenge-point"
          vectorEffect="non-scaling-stroke"
          style={{ "--i": i, ...(i < reached ? {} : { fill: "var(--ring-point-empty)" }) } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}
