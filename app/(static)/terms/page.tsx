import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { LegalArticle } from "@/components/LegalArticle";
import { termsIntro, termsSections } from "@/content/legal/terms";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use",
  description: `Terms governing your free use of ${BRAND_CONFIG.name} and its browser-based Unicode text generation tools.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPageLayout
      title={"Terms of Use"}
      breadcrumbLabel="Terms of Use"
      path="/terms"
      subtitle="Simple, plain-English terms for using the free text tools."
      lastUpdated="December 18, 2026"
    >
      <LegalArticle slug="terms" intro={termsIntro} sections={termsSections} />
    </LegalPageLayout>
  );
}
