import type { Metadata } from "next";
import { CookiePreferencesButton } from "@/components/CookiePreferencesButton";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { LegalArticle } from "@/components/LegalArticle";
import { cookieIntro, cookieSections } from "@/content/legal/cookie";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Cookie Policy",
  description: `Learn how ${BRAND_CONFIG.name} uses browser storage, how future analytics and advertising consent works, and how to control your preferences.`,
  path: "/cookie-policy",
});

export default function CookiePolicyPage() {
  return (
    <LegalPageLayout
      title={"Cookie Policy"}
      breadcrumbLabel="Cookie Policy"
      path="/cookie-policy"
      subtitle="Clear information about browser storage, cookies, and your consent choices."
      lastUpdated="December 18, 2026"
    >
      <LegalArticle slug="cookie" intro={cookieIntro} sections={cookieSections} afterFirstSection={<section className="space-y-3"><h2>Your Cookie Choices</h2><p>Review or change your consent preferences at any time:</p><p><span className="inline-block underline underline-offset-4"><CookiePreferencesButton /></span></p></section>} />
    </LegalPageLayout>
  );
}
