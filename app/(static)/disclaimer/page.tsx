import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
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
      title="Disclaimer"
      breadcrumbLabel="Disclaimer"
      path="/disclaimer"
      subtitle="Clear disclosures on Unicode character display, third-party platforms, and language support."
      lastUpdated="December 18, 2026"
    >
      <section className="space-y-3">
        <h2>1. Unicode Characters, Not Downloadable Fonts</h2>
        <p>
          Although people commonly search for &ldquo;fancy fonts&rdquo; or
          &ldquo;Instagram fonts&rdquo;, the tools on{" "}
          <strong>{BRAND_CONFIG.name}</strong> generate standard Unicode
          characters rather than downloadable font files (<code>.ttf</code> or{" "}
          <code>.otf</code>). How each character looks depends on the viewer&apos;s
          operating system, installed fonts, browser, and Unicode version.
        </p>
      </section>

      <section className="space-y-3">
        <h2>2. No Third-Party Affiliation</h2>
        <p>
          {BRAND_CONFIG.name} is an independent utility website and is not
          affiliated with, endorsed by, or sponsored by Instagram, Meta,
          Facebook, WhatsApp, Discord, TikTok, X Corp., or any video game
          publisher. All product names and trademarks belong to their respective
          owners.
        </p>
      </section>

      <section className="space-y-3">
        <h2>3. Language &amp; Script Limitations</h2>
        <p>
          Unicode mathematical alphabets (bold, italic, cursive, gothic,
          double-struck, and monospace) were defined for Latin (English)
          characters only. They do not convert Urdu, Arabic, Hindi, or other
          non-Latin scripts into bold or cursive Unicode alphabets. For those
          scripts, our tools preserve your original text intact and offer
          decorative borders and symbols.
        </p>
      </section>
      <section className="space-y-3">
        <h2>4. Names, Bios and Platform Rules</h2>
        <p>Character limits, reserved symbols and username rules can change without notice. A style shown as fitting a limit is an estimate based on the information available when the tool was updated, so always check the final result inside the app or game before saving it.</p>
      </section>

      <section className="space-y-3">
        <h2>5. Image Downloads</h2>
        <p>Image-font downloads are artwork created in your browser from self-hosted typefaces. Their licence labels are provided for guidance; if you plan a large commercial campaign, check the licence for the specific typeface before use.</p>
      </section>
    </LegalPageLayout>
  );
}

