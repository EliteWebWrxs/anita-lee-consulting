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

export type DialParts = { revenue: number; product: number; provider: number; other: number; profit: number };

/**
 * Live revenue dial for the calculator result (4.14). The full circle is
 * monthly revenue; clockwise from 12: product, provider pay, processing and
 * fixed costs (ink-muted, 4 px), then profit (teal, 8 px). On a loss the
 * costs are scaled to fill the circle and there is no profit segment. With
 * no revenue only the track shows. Decorative: the numbers are in HTML.
 */
export function RevenueDial({ parts, size = 240 }: { parts: DialParts | null; size?: number }) {
  const c = circumference();
  const gap = 1.5;
  const costs = parts ? [parts.product, parts.provider, parts.other] : [];
  const totalCosts = costs.reduce((sum, v) => sum + Math.max(0, v), 0);
  const base = parts ? (parts.profit < 0 ? totalCosts : parts.revenue) : 0;
  const shares =
    parts && base > 0
      ? [...costs.map((v) => ({ share: Math.max(0, v) / base, profit: false })), ...(parts.profit > 0 ? [{ share: parts.profit / base, profit: true }] : [])]
      : [];
  let start = 0;
  return (
    <svg viewBox={VIEWBOX} width={size} height={size} aria-hidden="true" focusable="false" className="ring shrink-0">
      <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" className="ring-track" vectorEffect="non-scaling-stroke" />
      <g fill="none" transform={`rotate(-90 ${CENTER} ${CENTER})`}>
        {shares.map(({ share, profit }, i) => {
          const from = start;
          start += share;
          if (share * c <= gap) return null;
          const length = round2(share * c - gap);
          return (
            <circle
              key={i}
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              className={profit ? "dial-profit" : "dial-cost"}
              strokeDasharray={`${length} ${round2(c - length)}`}
              strokeDashoffset={round2(-(from * c + gap / 2))}
              // No non-scaling-stroke here: Chrome would read the dash lengths in screen
              // pixels. Instead the CSS stroke widths are converted to viewBox units.
              style={{ strokeWidth: round2(((profit ? 8 : 4) * 120) / size) } as React.CSSProperties}
            />
          );
        })}
      </g>
    </svg>
  );
}
