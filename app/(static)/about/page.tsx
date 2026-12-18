import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: `About ${BRAND_CONFIG.name}`,
  description: `Learn how ${BRAND_CONFIG.name} generates fast, private, browser-based Unicode fancy text styles without downloads or sign-ups.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <LegalPageLayout
      title={`About ${BRAND_CONFIG.name}`}
      breadcrumbLabel="About"
      path="/about"
      subtitle="A fast, privacy-first Unicode fancy text studio built for modern browsers and mobile devices."
    >
      <section className="space-y-3">
        <h2>Our Mission</h2>
        <p>
          <strong>{BRAND_CONFIG.name}</strong> makes it simple to turn everyday
          text into clean, copy-and-paste Unicode styles for social media bios,
          captions, chats, server channels, and creative profiles—without noisy
          pop-ups, broken symbols, or unnecessary sign-ups.
        </p>
      </section>

      <section className="space-y-3">
        <h2>How It Works</h2>
        <p>
          Every text transformation runs locally inside your browser using
          standard Unicode character mappings—including Mathematical
          Alphanumeric Symbols, Enclosed Alphanumerics, Small Capitals,
          Fullwidth forms, and decorative symbols. Because nothing is sent to a
          remote server, generating styles is near-instant and keeps your text
          private on your own device.
        </p>
        <p>
          Our transformation engine processes text by Unicode grapheme clusters
          so complex emoji, surrogate pairs, punctuation, and non-Latin scripts
          such as Urdu and Arabic are preserved without corruption.
        </p>
      </section>

      <section className="space-y-3">
        <h2>Honesty &amp; Accessibility</h2>
        <ul>
          <li>
            <strong>Real Unicode, not installed fonts:</strong> We explain
            clearly how Unicode glyphs work and why display varies across
            operating systems and apps.
          </li>
          <li>
            <strong>Screen-reader awareness:</strong> Every generator includes a
            clear accessibility reminder and a one-click Copy Plain Text option.
          </li>
          <li>
            <strong>No fake claims:</strong> We do not claim universal support
            across every device or game, and we never fabricate ratings or
            reviews.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>Independent Website</h2>
        <p>{BRAND_CONFIG.name} Online is an independent fancy-text tool website. It is not lingojam.com and does not claim affiliation with that website or with the social networks and games named in tool titles.</p>
        <p>Some tools also create downloadable PNG or SVG artwork using self-hosted open-licence typefaces. Licence labels are shown with those image fonts, while ordinary copy-and-paste results remain Unicode text.</p>
      </section>

      <section className="space-y-3">
        <h2>Explore Our Tools</h2>
        <p>
          Start with the{" "}
          <Link
            href="/fancy-text-generator"
            className="font-medium text-brand-primary-soft underline underline-offset-4"
          >
            Main Fancy Text Generator
          </Link>
          , or try dedicated tools like{" "}
          <Link
            href="/cursive-font-generator"
            className="font-medium text-brand-primary-soft underline underline-offset-4"
          >
            Cursive Font Generator
          </Link>
          ,{" "}
          <Link
            href="/instagram-fonts"
            className="font-medium text-brand-primary-soft underline underline-offset-4"
          >
            Instagram Fonts
          </Link>
          , and{" "}
          <Link
            href="/discord-fonts"
            className="font-medium text-brand-primary-soft underline underline-offset-4"
          >
            Discord Fonts
          </Link>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}

