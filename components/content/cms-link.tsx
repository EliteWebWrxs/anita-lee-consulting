import Link from "next/link";
import type { Link as LinkValue } from "@/lib/content/types";

/** Link from a Sanity `link` object. Internal paths use next/link. */
export function CmsLink({ link }: { link: LinkValue }) {
  if (!link.href) return null;
  const label = link.label ?? link.href;
  if (link.href.startsWith("/")) return <Link href={link.href}>{label}</Link>;
  return (
    <a href={link.href} {...(link.openInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {label}
    </a>
  );
}
