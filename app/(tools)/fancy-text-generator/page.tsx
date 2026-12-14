import type { Metadata } from "next";
import { Copy, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FancyGeneratorWithPreview } from "@/components/FancyGeneratorWithPreview";
import { HomeFaqSection } from "@/components/HomeFaqSection";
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
    <div className="fancy-v3 w-full bg-bg-main">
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

      {/* Compact gradient hero */}
      <section
        aria-labelledby="hero-heading"
        data-testid="hero-band"
        className="fancy-hero-band relative overflow-hidden text-white"
      >
        <div aria-hidden="true" className="fancy-hero-dots pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[8%] h-56 w-56 rounded-full bg-[#D94678]/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-[4%] h-56 w-56 rounded-full bg-[#F294B4]/30 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1200px] px-4 pt-3 pb-3.5 sm:px-6 sm:pt-3.5 sm:pb-4">
          <div className="[&_a]:text-white/75 [&_a:hover]:text-white [&_span]:text-white/90">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Fancy Text Generator", href: "/fancy-text-generator" },
              ]}
            />
          </div>

          <div className="mx-auto mt-1.5 max-w-3xl space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Unicode Styles · Instant Copy · No Sign-up</span>
            </span>

            <h1
              id="hero-heading"
              className="font-display text-[30px] leading-[1.05] font-bold tracking-[-0.025em] sm:text-[44px]"
            >
              Fancy Text <span className="fancy-gradient-word">Generator</span>
            </h1>

            <p className="mx-auto max-w-xl text-[13px] leading-snug text-white/85 sm:text-[15px]">
              Type once, get stylish Unicode fonts for Instagram,
              TikTok, Discord, gaming tags, and creative bios — copy in one click.
            </p>

            <div className="tabs-scroll-hidden flex items-center justify-start gap-2 overflow-x-auto pt-0.5 text-xs font-semibold sm:flex-wrap sm:justify-center">
              {[
                { icon: Zap, label: "Live instant preview" },
                { icon: Copy, label: "One-click copy" },
                { icon: ShieldCheck, label: "100% free & private" },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 whitespace-nowrap text-white backdrop-blur-sm"
                >
                  <Icon className="h-3.5 w-3.5 text-[#FFD7E6]" aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* Live generator + synced platform preview (shared lifted state) */}
      <FancyGeneratorWithPreview />

      {/* Cohesive Editorial FAQ */}
      <div className="fancy-band-faq">
        <div className="editorial-section-perf mx-auto max-w-[1200px] px-4 pt-10 pb-12 sm:px-6">
          <HomeFaqSection items={GENERATOR_FAQS} />
        </div>
      </div>
    </div>
  );
}
