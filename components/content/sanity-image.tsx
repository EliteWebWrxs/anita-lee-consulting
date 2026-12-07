import Image from "next/image";
import type { SanityImage as SanityImageValue } from "@/lib/content/types";

/** Sanity image with its required alt text (decorative images get alt=""). */
export function SanityImage({
  image,
  sizes = "100vw",
  priority = false,
  className,
}: {
  image: SanityImageValue | null | undefined;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  if (!image?.url || !image.width || !image.height) return null;
  return (
    <Image
      src={image.url}
      alt={image.decorative ? "" : (image.alt ?? "")}
      width={image.width}
      height={image.height}
      sizes={sizes}
      priority={priority}
      className={className ?? "block h-auto w-full"}
    />
  );
}
