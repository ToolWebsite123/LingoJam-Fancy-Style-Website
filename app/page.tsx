import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { FAQSection } from "@/components/FAQSection";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getLiveToolsBySection } from "@/lib/constants/tools";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildFaqSchema,
  buildWebApplicationSchema,
  type FaqEntry,
} from "@/lib/seo/schema";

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

export default function HomePage() {
  const liveStyleTools = [
    ...getLiveToolsBySection("font-generator"),
    ...getLiveToolsBySection("text-styles"),
  ];
  const liveSocialTools = getLiveToolsBySection("social-media");

  return (
    <div className="mx-auto max-w-[1000px] space-y-16 px-4 py-10 sm:px-6 sm:py-14">
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} Fancy Text Generator`,
          description: HOMEPAGE_DESCRIPTION,
          path: "/",
        })}
      />
      <JsonLd data={buildFaqSchema(HOMEPAGE_FAQS)} />

      {/* PRD v1.4 Section 3.1 & 3.2 — Clean centered hero (no badge) + input + 2-col results */}
      <section aria-labelledby="hero-heading" className="space-y-8">
        <div className="mx-auto max-w-[760px] space-y-3 text-center">
          <h1
            id="hero-heading"
            className="font-heading text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl"
          >
            Fancy Text Generator – Create Stylish Text Instantly
          </h1>

          <p className="mx-auto max-w-xl text-base leading-relaxed text-text-secondary">
            Transform your normal text into beautiful fancy, aesthetic and
            Unicode styles. Choose your favourite design, copy it and use it
            anywhere.
          </p>
        </div>

        <FancyTextGenerator toolPath="/" />
      </section>

      {/* PRD v1.4 Section 3.6 — Readable SEO sections + contextual links to live MVP tools only */}
      <div className="mx-auto max-w-[760px] space-y-12 border-t border-border-subtle/80 pt-12">
        {/* Live Dedicated Style & Social Tools (only live Phase 2 routes) */}
        {liveStyleTools.length > 0 || liveSocialTools.length > 0 ? (
          <section
            id="explore-tools"
            aria-labelledby="explore-tools-heading"
            className="scroll-mt-24 space-y-6"
          >
            <div className="space-y-2">
              <h2
                id="explore-tools-heading"
                className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
              >
                Dedicated Font &amp; Social Media Tools
              </h2>
              <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
                Open a focused generator for specific Unicode styles or
                platforms, complete with examples and compatibility guidance.
              </p>
            </div>

            {liveSocialTools.length > 0 ? (
              <div className="space-y-2">
                <h3 className="font-heading text-xs font-semibold tracking-wider text-text-secondary uppercase">
                  Social Media Fonts
                </h3>
                <ul className="divide-y divide-border-subtle/70 border-y border-border-subtle/70">
                  {liveSocialTools.map((tool) => (
                    <li key={tool.id}>
                      <Link
                        href={tool.url}
                        className="group flex min-h-12 items-center justify-between gap-4 py-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <span className="block font-heading text-sm font-semibold text-text-main transition-colors group-hover:text-brand-primary-soft sm:text-base">
                            {tool.name}
                          </span>
                          <span className="mt-0.5 block text-xs text-text-secondary sm:text-sm">
                            {tool.shortDescription}
                          </span>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-text-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary-soft"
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
                <h3 className="font-heading text-xs font-semibold tracking-wider text-text-secondary uppercase">
                  Popular Font &amp; Text Styles
                </h3>
                <ul className="divide-y divide-border-subtle/70 border-y border-border-subtle/70">
                  {liveStyleTools.map((tool) => (
                    <li key={tool.id}>
                      <Link
                        href={tool.url}
                        className="group flex min-h-12 items-center justify-between gap-4 py-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <span className="block font-heading text-sm font-semibold text-text-main transition-colors group-hover:text-brand-primary-soft sm:text-base">
                            {tool.name}
                          </span>
                          <span className="mt-0.5 block text-xs text-text-secondary sm:text-sm">
                            {tool.shortDescription}
                          </span>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-text-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-brand-primary-soft"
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
          id="how-to-use"
          aria-labelledby="how-to-use-heading"
          className="scroll-mt-24 space-y-4"
        >
          <h2
            id="how-to-use-heading"
            className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
          >
            How to Use the Generator
          </h2>
          <ol className="list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-text-secondary sm:text-base">
            <li>
              <strong className="font-medium text-text-main">
                Enter or paste your text
              </strong>{" "}
              (up to 1,000 characters) into the box above.
            </li>
            <li>
              <strong className="font-medium text-text-main">
                Press Generate or hit Enter
              </strong>{" "}
              (use Shift+Enter whenever you want a new line).
            </li>
            <li>
              <strong className="font-medium text-text-main">
                Browse categories or scroll down
              </strong>{" "}
              to reveal more bold, cursive, gothic, bubble, small, decorative,
              special, and symbol variations.
            </li>
            <li>
              <strong className="font-medium text-text-main">
                Click any box or copy icon
              </strong>{" "}
              to copy immediately, then paste into Instagram, Discord, TikTok,
              WhatsApp, or supported games.
            </li>
          </ol>
        </section>

        <section
          id="what-is-unicode"
          aria-labelledby="what-is-unicode-heading"
          className="scroll-mt-24 space-y-4"
        >
          <h2
            id="what-is-unicode-heading"
            className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
          >
            What Is Unicode Fancy Text?
          </h2>
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
            Fancy text generators do not install downloadable font files on your
            device. Instead, they map ordinary Latin letters and digits to
            specialized characters already defined in the international{" "}
            <strong className="font-medium text-text-main">Unicode</strong>{" "}
            standard — including Mathematical Alphanumeric Symbols, Enclosed
            Alphanumerics, Small Capitals, and Fullwidth glyphs.
          </p>
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
            Because those glyphs are plain Unicode text characters, they survive
            copying and pasting into apps that normally restrict custom fonts.
            Our transformation engine processes text at Unicode grapheme
            boundaries so emoji, surrogate pairs, whitespace, and punctuation
            stay intact.
          </p>
        </section>

        <section
          id="compatibility"
          aria-labelledby="compatibility-heading"
          className="scroll-mt-24 space-y-4"
        >
          <h2
            id="compatibility-heading"
            className="font-heading text-xl font-bold tracking-tight text-text-main sm:text-2xl"
          >
            Compatibility Information
          </h2>
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
            No Unicode style renders identically everywhere. Appearance depends
            on the viewer&apos;s operating system, installed system fonts,
            application rendering engine, and Unicode version.
          </p>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-secondary sm:text-base">
            <li>
              <strong className="font-medium text-text-main">
                Latin letters &amp; digits:
              </strong>{" "}
              Bold, Italic, Cursive, Gothic, Bubble, and Monospace styles
              convert English A–Z / a–z letters cleanly, while preserving
              unsupported symbols.
            </li>
            <li>
              <strong className="font-medium text-text-main">
                Urdu, Arabic &amp; non-Latin scripts:
              </strong>{" "}
              Original letters are always preserved untouched. Use Decorative
              and Symbols styles to frame non-Latin text without altering it.
            </li>
            <li>
              <strong className="font-medium text-text-main">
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
  );
}
