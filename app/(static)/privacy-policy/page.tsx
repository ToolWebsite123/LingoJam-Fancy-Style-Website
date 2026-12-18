import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageLayout } from "@/components/LegalPageLayout";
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
      title="Privacy Policy"
      breadcrumbLabel="Privacy Policy"
      path="/privacy-policy"
      subtitle={`How ${BRAND_CONFIG.name} protects your privacy when using our online Unicode text tools.`}
      lastUpdated="December 18, 2026"
    >
      <section className="space-y-3">
        <h2>1. Your Text Stays in Your Browser</h2>
        <p>
          All fancy text transformations on <strong>{BRAND_CONFIG.name}</strong>{" "}
          run locally inside your web browser. We do not send the text you type,
          paste, or generate to our servers, and we do not store your generated
          text in any database.
        </p>
        <p>
          You do not need an account, username, or password to use this website.
        </p>
      </section>

      <section className="space-y-3">
        <h2>2. Local Browser Storage</h2>
        <p>
          We store non-personal interface preferences locally in your
          browser&apos;s <code>localStorage</code>—including your Light or Dark
          theme selection (<code>lingojam_theme_v1</code>), Cookie Consent
          settings (<code>lingojam_consent_v1</code>), saved favorite styles,
          preview font size, view mode, and optional recent inputs that stay
          strictly on your device. You can clear this data at any time through
          your browser settings, and the generator continues working even if
          local storage is blocked.
        </p>
      </section>

      <section className="space-y-3">
        <h2>3. Analytics, Advertising &amp; Consent</h2>
        <p>
          We plan to use privacy-configured analytics (Google Analytics 4) to
          measure high-level interactions—such as which tool pages are opened or
          when a Copy or Generate button is used—and advertising (Google
          AdSense) to keep our tools free.
        </p>
        <ul>
          <li>
            We <strong>never</strong> include text you type or generated Unicode
            output in analytics events or advertising requests.
          </li>
          <li>
            Before enabling advertising or non-essential analytics for visitors
            in regions requiring consent (including the EEA, UK, and
            Switzerland), we will present a Google-certified Consent Management
            Platform (CMP) with Google Consent Mode v2 so you can accept,
            reject, or update your choices at any time.
          </li>
        </ul>
        <p>
          For full details about browser storage and cookies, please read our{" "}
          <Link
            href="/cookie-policy"
            className="font-medium text-brand-primary-soft underline underline-offset-4"
          >
            Cookie Policy
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2>4. Infrastructure &amp; Server Logs</h2>
        <p>
          Our website is served via Cloudflare edge infrastructure. Standard
          network request metadata (such as IP address, browser user agent, and
          requested URL path) may be processed temporarily by our hosting
          provider for security, DDoS protection, and delivery reliability.
        </p>
      </section>

      <section className="space-y-3">
        <h2>5. Feedback and Broken-Style Reports</h2>
        <p>If you choose to submit the contact form or a broken-style report, the details you provide, such as an optional name, email address, message, page, browser and device information, are sent to the website server so the issue can be reviewed. Do not include passwords or sensitive personal information in a report.</p>
      </section>

      <section className="space-y-3">
        <h2>6. Offline Cache</h2>
        <p>The site may register a service worker that caches page files and assets on your device so previously visited tools can load faster or work with a poor connection. This cache stays in your browser and can be removed through browser site-data settings.</p>
      </section>

      <section className="space-y-3">
        <h2>7. Contacting Us About Privacy</h2>
        <p>
          If you have any questions about this Privacy Policy, email us at{" "}
          <a
            href={`mailto:${BRAND_CONFIG.contactEmail}`}
            className="font-medium text-brand-primary-soft underline underline-offset-4"
          >
            {BRAND_CONFIG.contactEmail}
          </a>
          . If you email us, we use your message solely to reply to your inquiry.
        </p>
      </section>
    </LegalPageLayout>
  );
}

