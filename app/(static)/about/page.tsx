import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { LegalArticle } from "@/components/LegalArticle";
import { aboutIntro, aboutSections } from "@/content/legal/about";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `About ${BRAND_CONFIG.name}`,
  description: `Learn how ${BRAND_CONFIG.name} generates fast, private, browser-based Unicode fancy text styles without downloads or sign-ups.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <LegalPageLayout
      title={`About ${BRAND_CONFIG.name}`}
      breadcrumbLabel="About"
      path="/about"
      subtitle="A fast, privacy-first Unicode fancy text studio built for modern browsers and mobile devices."
      lastUpdated="December 18, 2026"
    >
      <LegalArticle slug="about" intro={aboutIntro} sections={aboutSections} />
    </LegalPageLayout>
  );
}
