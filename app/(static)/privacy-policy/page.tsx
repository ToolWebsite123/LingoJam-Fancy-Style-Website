import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { LegalArticle } from "@/components/LegalArticle";
import { privacyIntro, privacySections } from "@/content/legal/privacy";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `Privacy Policy`,
  description: `How ${BRAND_CONFIG.name} handles privacy: 100% browser-side text transformations, no user text stored on servers, and consent-based analytics disclosures.`,
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title={"Privacy Policy"}
      breadcrumbLabel="Privacy Policy"
      path="/privacy-policy"
      subtitle="How your privacy is protected when you use these online Unicode text tools."
      lastUpdated="December 18, 2026"
    >
      <LegalArticle slug="privacy" intro={privacyIntro} sections={privacySections} />
    </LegalPageLayout>
  );
}
