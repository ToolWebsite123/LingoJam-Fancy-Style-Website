import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { FAQSection } from "@/components/FAQSection";
import { HeroDemoStrip } from "@/components/HeroDemoStrip";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getLiveToolsBySection } from "@/lib/constants/tools";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildFaqSchema,
  buildWebApplicationSchema,
  type FaqEntry,
} from "@/lib/seo/schema";
import { TEXT_STYLES } from "@/lib/unicode/registry";

const HOMEPAGE_TITLE = `Fancy Text Generator – Create Stylish Unicode Text | ${BRAND_CONFIG.name}`;
const HOMEPAGE_DESCRIPTION =
  "Transform normal text into bold, cursive, gothic, bubble, small, decorative, and special Unicode styles. Generate and copy with one click directly in your browser.";

export const metadata: Metadata = buildPageMetadata({
  title: HOMEPAGE_TITLE,
  description: HOMEPAGE_DESCRIPTION,
  path: "/",
});

const HOMEPAGE_FAQS: readonly FaqEntry[] = [
  {
    question: "Are these real downloadable fonts or Unicode characters?",
    answer:
      "They are standard Unicode characters — not downloadable font files. Because social media apps and games accept Unicode characters in text fields, these stylized letters keep their look when you copy and paste them into bios, captions, chats, and display names.",
  },
  {
    question: "Where does my text go when I press Generate?",
    answer:
      "Nowhere. Every transformation runs locally inside your web browser with zero server calls, so your text is never transmitted to or stored on a backend server.",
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
    question: "Is fancy Unicode text accessible to screen readers?",
    answer:
      "Many screen readers skip or awkwardly announce stylized mathematical Unicode characters. Use fancy text for short decorative highlights, and use normal plain text for important information, links, and announcements.",
  },
];

const HOW_TO_USE_STEPS = [
  {
    numeral: "01",
    title: "Type your text",
    body: "Enter or paste any name, bio line, or caption up to 1,000 characters in the command bar above.",
  },
  {
    numeral: "02",
    title: "Press Generate",
    body: "Hit Enter or click Generate to create bold, cursive, gothic, bubble, and aesthetic styles locally.",
  },
  {
    numeral: "03",
    title: "Click to copy",
    body: "Click any row to copy immediately, then paste straight into Instagram, Discord, TikTok, or games.",
  },
] as const;

export default function HomePage() {
  const styleCount = TEXT_STYLES.length;
  const liveStyleTools = [
    ...getLiveToolsBySection("font-generator"),
    ...getLiveToolsBySection("text-styles"),
  ];
  const liveSocialTools = getLiveToolsBySection("social-media");

  return (
    <div className="relative overflow-x-clip">
      {/* Subtle soft radial glow behind the hero ONLY (violet/pink 8-11% opacity) */}
      <div
        aria-hidden="true"
        className="hero-radial-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px]"
      />

      <div className="mx-auto max-w-[960px] space-y-24 px-4 pt-12 pb-16 sm:px-6 sm:pt-20 sm:pb-24">
        <JsonLd
          data={buildWebApplicationSchema({
            name: `${BRAND_CONFIG.name} Fancy Text Generator`,
            description: HOMEPAGE_DESCRIPTION,
            path: "/",
          })}
        />
        <JsonLd data={buildFaqSchema(HOMEPAGE_FAQS)} />

        {/* PRD v1.5 Section 3.1 & 3.2 — Editorial Hero + Live Demo Strip + Command Bar */}
        <section aria-labelledby="hero-heading" className="space-y-9 sm:space-y-11">
          <div className="mx-auto max-w-[740px] space-y-5 text-center">
            <div className="flex justify-center">
              <span
                data-testid="hero-pill"
                className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-white/85 px-3.5 py-1 text-xs font-medium text-text-secondary shadow-2xs"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-brand-primary"
                />
                <span>{styleCount} styles · Free · No signup</span>
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-heading text-[38px] leading-[1.05] font-extrabold tracking-[-0.03em] text-text-main sm:text-[56px] lg:text-[64px]"
            >
              Fancy Text Generator — make your text{" "}
              <em className="font-display text-[1.08em] font-normal tracking-normal text-brand-primary italic">
                stand out
              </em>
            </h1>

            <p className="mx-auto max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
              Turn ordinary words into crisp Unicode styles for bios, captions,
              nicknames, and messages — generated privately in your browser.
            </p>

            <HeroDemoStrip />
          </div>

          <FancyTextGenerator toolPath="/" />
        </section>

        {/* PRD v1.5 Section 3.6 — Calm Editorial Content Sections (~680px max width) */}
        <div className="mx-auto max-w-[680px] space-y-20 border-t border-border-subtle/80 pt-16">
          {/* How to Use — 3 numbered steps in one row with big Instrument Serif numerals */}
          <section
            id="how-to-use"
            aria-labelledby="how-to-use-heading"
            className="scroll-mt-24 space-y-8"
          >
            <h2
              id="how-to-use-heading"
              className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
            >
              How to Use
            </h2>

            <ol className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-7">
              {HOW_TO_USE_STEPS.map((step) => (
                <li key={step.numeral} className="space-y-2.5">
                  <span
                    aria-hidden="true"
                    className="font-display block text-5xl leading-none text-brand-primary"
                  >
                    {step.numeral}
                  </span>
                  <h3 className="font-heading text-base font-semibold tracking-tight text-text-main">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-text-secondary">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* Live Dedicated Style & Social Tools (strictly live Phase 2 routes) */}
          {liveStyleTools.length > 0 || liveSocialTools.length > 0 ? (
            <section
              id="explore-tools"
              aria-labelledby="explore-tools-heading"
              className="scroll-mt-24 space-y-7"
            >
              <div className="space-y-2">
                <h2
                  id="explore-tools-heading"
                  className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
                >
                  Dedicated Font &amp; Social Media Tools
                </h2>
                <p className="text-sm leading-[1.7] text-text-secondary sm:text-base">
                  Open a focused generator for specific Unicode styles or
                  platforms, complete with live examples and compatibility
                  guidance.
                </p>
              </div>

              {liveSocialTools.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                    Social Media Fonts
                  </h3>
                  <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                    {liveSocialTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.url}
                          className="group -mx-3 flex min-h-12 items-center justify-between gap-4 rounded-xl px-3 py-3.5 transition-colors hover:bg-[#F3F1FF]"
                        >
                          <div className="min-w-0">
                            <span className="block font-heading text-sm font-semibold text-text-main transition-colors group-hover:text-brand-primary sm:text-base">
                              {tool.name}
                            </span>
                            <span className="mt-0.5 block text-xs text-text-secondary sm:text-sm">
                              {tool.shortDescription}
                            </span>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-text-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {liveStyleTools.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                    Popular Font &amp; Text Styles
                  </h3>
                  <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                    {liveStyleTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.url}
                          className="group -mx-3 flex min-h-12 items-center justify-between gap-4 rounded-xl px-3 py-3.5 transition-colors hover:bg-[#F3F1FF]"
                        >
                          <div className="min-w-0">
                            <span className="block font-heading text-sm font-semibold text-text-main transition-colors group-hover:text-brand-primary sm:text-base">
                              {tool.name}
                            </span>
                            <span className="mt-0.5 block text-xs text-text-secondary sm:text-sm">
                              {tool.shortDescription}
                            </span>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-text-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          ) : null}

          <section
            id="what-is-unicode"
            aria-labelledby="what-is-unicode-heading"
            className="scroll-mt-24 space-y-4"
          >
            <h2
              id="what-is-unicode-heading"
              className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
            >
              What Is Unicode Fancy Text?
            </h2>
            <p className="text-sm leading-[1.75] text-text-secondary sm:text-base">
              Fancy text generators do not install downloadable font files on
              your device. Instead, they map ordinary Latin letters and digits
              to specialized characters already defined in the international{" "}
              <strong className="font-semibold text-text-main">Unicode</strong>{" "}
              standard — including Mathematical Alphanumeric Symbols, Enclosed
              Alphanumerics, Small Capitals, and Fullwidth glyphs.
            </p>
            <p className="text-sm leading-[1.75] text-text-secondary sm:text-base">
              Because those glyphs are plain Unicode text characters, they
              survive copying and pasting into apps that normally restrict
              custom fonts. Our transformation engine processes text at Unicode
              grapheme boundaries so emoji, surrogate pairs, whitespace, and
              punctuation stay intact.
            </p>
          </section>

          <section
            id="compatibility"
            aria-labelledby="compatibility-heading"
            className="scroll-mt-24 space-y-4"
          >
            <h2
              id="compatibility-heading"
              className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
            >
              Compatibility Information
            </h2>
            <p className="text-sm leading-[1.75] text-text-secondary sm:text-base">
              No Unicode style renders identically everywhere. Appearance
              depends on the viewer&apos;s operating system, installed system
              fonts, application rendering engine, and Unicode version.
            </p>
            <ul className="list-disc space-y-3 pl-5 text-sm leading-[1.7] text-text-secondary sm:text-base">
              <li>
                <strong className="font-semibold text-text-main">
                  Latin letters &amp; digits:
                </strong>{" "}
                Bold, Italic, Cursive, Gothic, Bubble, and Monospace styles
                convert English A–Z / a–z letters cleanly, while preserving
                unsupported symbols.
              </li>
              <li>
                <strong className="font-semibold text-text-main">
                  Urdu, Arabic &amp; non-Latin scripts:
                </strong>{" "}
                Original letters are always preserved untouched. Use Decorative
                and Symbols styles to frame non-Latin text without altering it.
              </li>
              <li>
                <strong className="font-semibold text-text-main">
                  Screen-reader accessibility:
                </strong>{" "}
                Stylized mathematical characters can be skipped or misread by
                assistive tools. Use normal plain text (or the Copy plain text
                link below your results) for important details.
              </li>
            </ul>
          </section>

          <FAQSection items={HOMEPAGE_FAQS} />
        </div>
      </div>
    </div>
  );
}
