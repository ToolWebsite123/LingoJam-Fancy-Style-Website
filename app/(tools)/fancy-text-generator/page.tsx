import type { Metadata } from "next";
import { Copy, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { HomeFaqSection } from "@/components/HomeFaqSection";
import { PlatformPreview } from "@/components/PlatformPreview";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { TEXT_STYLES } from "@/lib/unicode/registry";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
  type FaqEntry,
} from "@/lib/seo/schema";

const STYLE_COUNT = TEXT_STYLES.length;
const PAGE_TITLE = `Fancy Text Generator – Copy & Paste ${STYLE_COUNT} Unicode Fonts`;
const PAGE_DESCRIPTION = `Transform ordinary text into ${STYLE_COUNT} genuine Unicode fancy text styles for Instagram, TikTok, Discord, gaming, and more — instant live preview, compatibility badges, name-limit checker and one-click copy in your browser.`;

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/fancy-text-generator",
});

const GENERATOR_FAQS: readonly FaqEntry[] = [
  {
    question: "Are these real downloadable fonts or Unicode characters?",
    answer:
      "They are standard Unicode characters — not downloadable font files. Because social media apps and games accept Unicode characters in text fields, these stylized letters keep their look when you copy and paste them into bios, captions, chats, and display names.",
  },
  {
    question: "Where does my text go when I type?",
    answer:
      "Nowhere. Every transformation runs live inside your web browser with zero server calls, so your text is never transmitted to or stored on a backend server. Favorites and recent inputs stay locally inside your browser.",
  },
  {
    question: "Why do some fancy letters show up as boxes on certain devices?",
    answer:
      "Each operating system, browser, and app includes its own built-in Unicode font coverage. If a device does not include a glyph for a particular Unicode character, it shows a fallback box. Always preview pasted text inside your target app.",
  },
  {
    question: "Does fancy bold or cursive text work for Urdu or Arabic letters?",
    answer:
      "Unicode mathematical bold, cursive, and gothic alphabets exist only for Latin (English) letters. When you enter Urdu or Arabic text, our generator keeps your original letters intact and lets you frame them cleanly with Decorative and Symbols styles.",
  },
  {
    question: "Which fancy styles are safe for gaming names without boxes?",
    answer:
      "Use the Safe styles filter above. Bold, italic, small caps and monospace Unicode letters render on virtually every device. Bubble, squared and glitch/zalgo styles are the ones most often shown as empty boxes or rejected by games — each card carries a compatibility badge so you can check before copying.",
  },
  {
    question: "Why does my game reject a fancy name that looks short enough?",
    answer:
      "Most fancy Unicode letters count as 2 characters (UTF-16 units) in game name fields, so a 12-letter styled name can count as 24. Use the name limit checker above the styles — it shows both the visible count and the counted length for Free Fire, PUBG/BGMI, Discord, WhatsApp and Instagram bio limits.",
  },
];

export default function FancyTextGeneratorPage() {
  return (
    <div className="w-full bg-bg-main">
      <JsonLd
        data={buildBreadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Fancy Text Generator", href: "/fancy-text-generator" },
        ])}
      />
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} Fancy Text Generator`,
          description: PAGE_DESCRIPTION,
          path: "/fancy-text-generator",
        })}
      />
      <JsonLd data={buildFaqSchema(GENERATOR_FAQS)} />

      {/* Clean Airy Editorial Hero Header */}
      <section
        aria-labelledby="hero-heading"
        data-testid="hero-band"
        className="relative overflow-hidden bg-bg-main"
      >
        <div
          aria-hidden="true"
          className="hero-ambient-wave pointer-events-none absolute inset-x-0 top-0 h-full bg-[radial-gradient(ellipse_70%_80%_at_50%_0%,rgba(252,234,241,0.75),transparent_72%)]"
        />

        <div className="relative mx-auto max-w-[1200px] px-4 pt-4 pb-6 sm:px-6 sm:pt-5 sm:pb-7">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Fancy Text Generator", href: "/fancy-text-generator" },
            ]}
          />

          <div className="mx-auto mt-3 max-w-2xl space-y-3 text-center sm:mt-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-subtle px-3.5 py-1 text-xs font-semibold text-brand-primary">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{STYLE_COUNT} Unicode Styles · Instant Copy</span>
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-display text-[30px] leading-[1.12] font-bold tracking-[-0.025em] text-text-main sm:text-[42px] lg:text-[46px]"
            >
              Fancy Text <span className="text-brand-primary">Generator</span>
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base">
              Type or paste your text below to create stylish Unicode fonts for
              Instagram, TikTok, Discord, gaming tags, and creative bios.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 pt-0.5 text-xs font-medium text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Zap
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>Live instant preview</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Copy
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>One-click copy</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>100% free &amp; private</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Fancy Text Generator (demo text prefilled, styles visible on load) */}
      <FancyTextGenerator toolPath="/fancy-text-generator" defaultInputText="LingoJam" />

      {/* Platform preview mockups (own input state, approximation labeled in-component) */}
      <div className="mx-auto max-w-[1200px] px-4 pt-2 pb-2 sm:px-6">
        <PlatformPreview initialText="LingoJam" />
      </div>

      {/* Cohesive Editorial FAQ */}
      <div className="editorial-section-perf mx-auto max-w-[1200px] px-4 pt-6 pb-8 sm:px-6">
        <HomeFaqSection items={GENERATOR_FAQS} />
      </div>
    </div>
  );
}
