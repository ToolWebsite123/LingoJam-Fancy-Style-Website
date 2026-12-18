import type { Metadata } from "next";
import Link from "next/link";
import { CookiePreferencesButton } from "@/components/CookiePreferencesButton";
import { LegalPageLayout } from "@/components/LegalPageLayout";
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
      title="Cookie Policy"
      breadcrumbLabel="Cookie Policy"
      path="/cookie-policy"
      subtitle="Clear information about browser storage, cookies, and your consent choices."
      lastUpdated="December 18, 2026"
    >
      <section className="space-y-3">
        <h2>1. What Are Cookies &amp; Local Storage?</h2>
        <p>
          Cookies are small text files saved by websites in your browser.
          Modern browsers also provide <code>localStorage</code>, which stores
          lightweight preferences directly on your device without transmitting
          them on every network request.
        </p>
      </section>

      <section className="space-y-3">
        <h2>2. Strictly Functional Browser Storage</h2>
        <p>
          <strong>{BRAND_CONFIG.name}</strong> uses lightweight{" "}
          <code>localStorage</code> keys strictly on your device to remember
          your Light or Dark theme selection (<code>lingojam_theme_v1</code>),
          your Cookie Consent preferences (<code>lingojam_consent_v1</code>),
          saved favorite styles, preview font size, Grid/List view mode, and
          optional local recent inputs. None of these values are sent to our
          servers.
        </p>
      </section>

      <section className="space-y-3">
        <h2>3. Future Analytics &amp; Advertising Cookies</h2>
        <p>
          When Google Analytics 4 or Google AdSense are activated in future
          releases, those services may use cookies or similar identifiers
          strictly according to your consent preferences:
        </p>
        <ul>
          <li>
            Visitors in the EEA, UK, and Switzerland will be shown a
            Google-certified Consent Management Platform (CMP) integrated with
            Google Consent Mode v2 before advertising or non-essential analytics
            cookies are set.
          </li>
          <li>
            You will be able to review or change your consent choices at any
            time.
          </li>
          <li>
            Core fancy text generation always works even if you reject
            non-essential cookies or disable browser storage.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>4. Offline Cache</h2>
        <p>A service worker may cache visited pages and static assets on your device for faster loading and limited offline use. Clearing site data in your browser removes this cache.</p>
      </section>

      <section className="space-y-3">
        <h2>5. Managing Browser Cookies &amp; Consent</h2>
        <p>
          You can review or change your Google Consent Mode v2 preferences at
          any time using our{" "}
          <span className="inline-block underline underline-offset-4">
            <CookiePreferencesButton />
          </span>{" "}
          dialog, or clear cookies and local storage through your browser
          privacy settings. See also our{" "}
          <Link
            href="/privacy-policy"
            className="font-medium text-brand-primary-soft underline underline-offset-4"
          >
            Privacy Policy
          </Link>{" "}
          or contact us at{" "}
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

