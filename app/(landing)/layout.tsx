import { LivePreview } from "@/components/site/live-preview";

/**
 * Free-resource landing pages, tools and thank-you pages: NO site navigation
 * on purpose (one job per page, docs/seo-plan.md 2.1). Each page carries its
 * own small "back" link.
 */
export default function LandingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <main id="main">{children}</main>
      <LivePreview />
    </>
  );
}
