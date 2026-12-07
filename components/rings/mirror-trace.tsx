import { circumference, mirrorInBox, round2 } from "./geometry";

/**
 * P1 (anita-desk-mirror.jpg, 1920 x 2560). The mirror rim measured from the
 * original by fitting the brass frame edge: centre (0.6255, 0.156), rim
 * centre-line radius 0.241 x image width. The spec's starting values
 * (0.625, 0.17, 0.246) put the trace about 1.4% of the height too low; the
 * constants were adjusted, never the photo (5.1).
 */
export const HERO_MIRROR_IMAGE = { aspect: 3 / 4, cx: 0.6255, cy: 0.156, r: 0.241 } as const;

/** Box geometry per crop. 4:5 uses object-position 50% 12% (mobile, md). */
export const HERO_MIRROR = {
  crop45: mirrorInBox(HERO_MIRROR_IMAGE, { aspect: 4 / 5, widthUnits: 100, positionY: 0.12 }),
  native34: mirrorInBox(HERO_MIRROR_IMAGE, { aspect: 3 / 4, widthUnits: 120 }),
} as const;

/**
 * Where Anita's head covers the bottom of the mirror, in degrees clockwise
 * from 3 o'clock. The trace leaves this stretch out so it never draws a
 * line across her face; it is the same in every crop (angles are relative
 * to the mirror centre).
 */
export const HERO_MIRROR_GAP = { from: 85, to: 150 } as const;

/** SVG path for the visible rim: from the end of the gap, clockwise round to its start. */
export function rimArc(cx: number, cy: number, r: number, gap: { from: number; to: number } = HERO_MIRROR_GAP) {
  const point = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${round2(cx + r * Math.cos(a))} ${round2(cy + r * Math.sin(a))}`;
  };
  const sweep = 360 - (gap.to - gap.from);
  return {
    d: `M ${point(gap.to)} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${point(gap.from + 360)}`,
    length: round2((sweep / 360) * circumference(r)),
  };
}

/** Echo ring: 1 px, 60% opacity, r = 1.55 x the mirror radius (desktop only). */
export const ECHO_SCALE = 1.55;

function Trace({ geometry, echo }: { geometry: { viewBox: string; cx: number; cy: number; r: number }; echo: boolean }) {
  const rim = rimArc(geometry.cx, geometry.cy, geometry.r);
  const c = rim.length;
  return (
    <svg
      viewBox={geometry.viewBox}
      className="mirror-trace"
      aria-hidden="true"
      focusable="false"
      style={{ "--trace-c": `${c}`, overflow: echo ? "visible" : "hidden" } as React.CSSProperties}
    >
      {echo && (
        <circle
          className="echo"
          cx={geometry.cx}
          cy={geometry.cy}
          r={round2(geometry.r * ECHO_SCALE)}
          strokeWidth="1px"
          opacity={0.6}
          vectorEffect="non-scaling-stroke"
        />
      )}
      <path className="trace" d={rim.d} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Brass trace of the real mirror over the hero photo. Two variants switched by CSS breakpoint. */
export function MirrorTrace() {
  return (
    <>
      <span className="contents lg:hidden">
        <Trace geometry={HERO_MIRROR.crop45} echo={false} />
      </span>
      <span className="hidden lg:contents">
        <Trace geometry={HERO_MIRROR.native34} echo />
      </span>
    </>
  );
}
