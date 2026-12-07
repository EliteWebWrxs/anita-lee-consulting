import Image from "next/image";

export const SEAL_ALT = "Anita Lee Consulting seal: Align, Build, Create";

/**
 * The full brand seal (2.9). Until a vector exists [NEEDED: vector logo or
 * approval to redraw, intake Q3] this is the PNG. On deep teal it sits on a
 * paper disc with 6% padding, because the logo was made for white.
 */
export function Seal({ size = 96, onDark = false, alt = SEAL_ALT }: { size?: number; onDark?: boolean; alt?: string }) {
  const image = (
    <Image src="/images/seal.png" alt={alt} width={size} height={size} sizes={`${size}px`} className="block rounded-full" />
  );
  if (!onDark) return image;
  return (
    <span className="inline-block rounded-full bg-paper" style={{ padding: `${Math.round(size * 0.06)}px` }}>
      {image}
    </span>
  );
}
