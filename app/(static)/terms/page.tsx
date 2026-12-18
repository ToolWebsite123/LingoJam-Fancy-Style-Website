import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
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
      title="Terms of Use"
      breadcrumbLabel="Terms of Use"
      path="/terms"
      subtitle={`Simple, plain-English terms for using ${BRAND_CONFIG.name}.`}
      lastUpdated="December 18, 2026"
    >
      <section className="space-y-3">
        <h2>1. Free Utility Use</h2>
        <p>
          <strong>{BRAND_CONFIG.name}</strong> provides free online Unicode text
          transformation tools for personal, creative, and commercial text
          styling. You are responsible for how and where you use text you
          generate and copy.
        </p>
      </section>

      <section className="space-y-3">
        <h2>2. Acceptable Use</h2>
        <p>When using this site, you agree not to:</p>
        <ul>
          <li>
            Attempt to disrupt, overload, scrape abusively, or bypass security
            controls on the website or its hosting infrastructure.
          </li>
          <li>
            Use generated text to impersonate others, spam, harass, or violate
            the rules of third-party social networks or games.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>3. No Guarantee of Third-Party Compatibility</h2>
        <p>
          Generated results use standard Unicode characters provided on an
          &ldquo;as-is&rdquo; basis. Because third-party apps, operating
          systems, and games control their own font rendering and username
          policies, we cannot guarantee that every character will display
          identically or be accepted on every external platform.
        </p>
      </section>

      <section className="space-y-3">
        <h2>4. Intellectual Property</h2>
        <p>
          The website design, original copy, code, and branding belong to{" "}
          {BRAND_CONFIG.name}. Standard Unicode characters themselves are
          defined by the Unicode Consortium and may be used freely.
        </p>
      </section>

      <section className="space-y-3">
        <h2>5. Availability and Liability</h2>
        <p>Tools may be changed, paused or removed as the website develops. To the extent permitted by law, {BRAND_CONFIG.name} is not responsible for losses caused by a third-party platform rejecting, altering or removing text you copied from this site.</p>
      </section>

      <section className="space-y-3">
        <h2>6. Updates &amp; Contact</h2>
        <p>
          We may update these Terms as new tools launch. Questions can be sent
          to{" "}
          <a
            href={`mailto:${BRAND_CONFIG.contactEmail}`}
            className="font-medium text-brand-primary-soft underline underline-offset-4"
          >
            {BRAND_CONFIG.contactEmail}
          </a>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}

