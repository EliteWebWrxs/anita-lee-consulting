import { SiteChrome } from "@/components/site/site-chrome";

/** Public marketing pages: header and footer navigation. Kept out of /studio. */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteChrome>{children}</SiteChrome>;
}
