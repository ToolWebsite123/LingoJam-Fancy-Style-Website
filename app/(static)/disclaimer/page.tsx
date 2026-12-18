import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { LegalArticle } from "@/components/LegalArticle";
import { disclaimerIntro, disclaimerSections } from "@/content/legal/disclaimer";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Disclaimer",
  description: `Important information about Unicode text rendering, third-party trademarks, and language limitations on ${BRAND_CONFIG.name}.`,
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <LegalPageLayout
      title={"Disclaimer"}
      breadcrumbLabel="Disclaimer"
      path="/disclaimer"
      subtitle="Clear disclosures on Unicode character display, third-party platforms, and language support."
      lastUpdated="December 18, 2026"
    >
      <LegalArticle slug="disclaimer" intro={disclaimerIntro} sections={disclaimerSections} />
    </LegalPageLayout>
  );
}
