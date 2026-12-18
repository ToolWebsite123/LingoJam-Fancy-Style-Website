import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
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
      title="Accessibility Statement"
      breadcrumbLabel="Accessibility"
      path="/accessibility"
      subtitle={`Our commitment to keeping ${BRAND_CONFIG.name} usable for everyone—and honest guidance on Unicode text accessibility.`}
      lastUpdated="December 18, 2026"
    >
      <section className="space-y-3">
        <h2>1. Website Accessibility Features</h2>
        <p>
          We design and test <strong>{BRAND_CONFIG.name}</strong> with modern
          accessibility standards in mind:
        </p>
        <ul>
          <li>
            <strong>Semantic HTML &amp; landmarks:</strong> Clear heading
            hierarchy, skip-to-content navigation, and accessible form labels.
          </li>
          <li>
            <strong>Keyboard support:</strong> All buttons, dropdown menus,
            compatibility tooltips, and menus operate with keyboard navigation
            and visible focus outlines.
          </li>
          <li>
            <strong>Readable contrast in Light &amp; Dark Mode:</strong> Both
            themes are verified for high text contrast and comfortable{" "}
            <code>44×44px</code> mobile touch targets.
          </li>
          <li>
            <strong>Screen-reader status updates:</strong> Copy actions announce
            confirmation via live regions (<code>aria-live=&quot;polite&quot;</code>).
          </li>
          <li>
            <strong>Reduced motion:</strong> Scroll and reveal animations
            automatically disable when your operating system has{" "}
            <code>prefers-reduced-motion</code> enabled.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>2. Important Note About Stylized Unicode Text</h2>
        <p>
          Stylized mathematical Unicode characters (such as 𝐁𝐨𝐥𝐝, 𝒞𝓊𝓇𝓈𝒾𝓋ℯ, or
          𝔊𝔬𝔱𝔥𝔦𝔠) are not always pronounced cleanly by screen readers and
          braille displays. On every generator page, we display an accessibility
          reminder and provide a one-click <strong>Copy plain text</strong>{" "}
          option so you can easily keep important announcements, links, and
          instructions in standard readable text.
        </p>
      </section>

      <section className="space-y-3">
        <h2>3. Known Limitations</h2>
        <p>Some decorative symbols, combining marks and image-font previews may be difficult for assistive technology to interpret. Plain-text copying is the safest choice for essential information, and we continue to review labels, focus order and contrast as tools change.</p>
      </section>

      <section className="space-y-3">
        <h2>4. Report an Accessibility Issue</h2>
        <p>
          If you encounter any barrier while using {BRAND_CONFIG.name}, please
          email us at{" "}
          <a
            href={`mailto:${BRAND_CONFIG.contactEmail}`}
            className="font-medium text-brand-primary-soft underline underline-offset-4"
          >
            {BRAND_CONFIG.contactEmail}
          </a>{" "}
          with the page URL and issue details so we can fix it promptly.
        </p>
      </section>
    </LegalPageLayout>
  );
}

