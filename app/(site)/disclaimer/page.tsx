import type { Metadata } from "next";
import { LegalPage } from "@/components/page/legal-page";
import { getPageBySlug } from "@/lib/content/pages";
import { LEGAL } from "@/lib/pages/legal";
import { pageMetadata } from "@/lib/seo/metadata";

const LEGAL_PAGE = LEGAL.disclaimer;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug(LEGAL_PAGE.slug);
  return pageMetadata({ ...LEGAL_PAGE.seo, path: LEGAL_PAGE.path, seo: page?.seo });
}

export default async function DisclaimerPage() {
  const page = await getPageBySlug(LEGAL_PAGE.slug);
  return <LegalPage page={page} title={LEGAL_PAGE.title} path={LEGAL_PAGE.path} fallback={LEGAL_PAGE.fallback} />;
}
