import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { LegalArticle } from "@/components/LegalArticle";
import { accessibilityIntro, accessibilitySections } from "@/content/legal/accessibility";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Accessibility Statement",
  description: `Accessibility practices on ${BRAND_CONFIG.name}, plus guidance on screen-reader limitations when using Unicode fancy text.`,
  path: "/accessibility",
});

export default function AccessibilityPage() {
  return (
    <LegalPageLayout
      title={"Accessibility"}
      breadcrumbLabel="Accessibility"
      path="/accessibility"
      subtitle="Our commitment to keeping the tools usable for everyone, with honest guidance on styled Unicode text."
      lastUpdated="December 18, 2026"
    >
      <LegalArticle slug="accessibility" intro={accessibilityIntro} sections={accessibilitySections} />
    </LegalPageLayout>
  );
}
