import { PortableText, type PortableTextComponents } from "next-sanity";
import type { RichText as RichTextValue, SanityImage as SanityImageValue } from "@/lib/content/types";
import { SanityImage } from "./sanity-image";

const components: PortableTextComponents = {
  types: {
    accessibleImage: ({ value }: { value: SanityImageValue }) => <SanityImage image={value} sizes="(max-width: 720px) 100vw, 720px" />,
  },
  marks: {
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : undefined;
      const newTab = value?.openInNewTab === true;
      return (
        <a href={href} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {children}
        </a>
      );
    },
  },
};

export function RichText({ value }: { value: RichTextValue | null | undefined }) {
  if (!value || value.length === 0) return null;
  return <PortableText value={value} components={components} />;
}
