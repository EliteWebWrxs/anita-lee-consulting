import { SiteChrome } from "@/components/site/site-chrome";

/**
 * The homepage has its own layout because its header sits on the deep-teal
 * hero (docs/design-spec.md 4.1) and carries the mobile "Booking a speaker?"
 * strip. No popup on the home first view (4.10).
 */
export default function HomeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <SiteChrome headerTone="dark" speakerStrip popup={false}>
      {children}
    </SiteChrome>
  );
}
