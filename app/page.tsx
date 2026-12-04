import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { FAQSection } from "@/components/FAQSection";
import { JsonLd } from "@/components/JsonLd";

const CustomStyleBuilder = dynamic(() =>
  import("@/components/CustomStyleBuilder").then(
    (mod) => mod.CustomStyleBuilder,
  ),
);

const PngExportTool = dynamic(() =>
  import("@/components/PngExportTool").then((mod) => mod.PngExportTool),
);
import { getAllBlogPosts } from "@/content/blog/posts";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { getLiveToolsBySection } from "@/lib/constants/tools";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildFaqSchema,
  buildWebApplicationSchema,
  type FaqEntry,
} from "@/lib/seo/schema";

const HOMEPAGE_TITLE = `Fancy Text Generator – Make Your Text Stand Out | ${BRAND_CONFIG.name}`;
const HOMEPAGE_DESCRIPTION =
  "Transform ordinary text into beautiful Unicode fonts and stylish copy-paste text for Instagram, TikTok, Discord, gaming, and more — live in your browser.";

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
    question: "Is fancy Unicode text accessible to screen readers?",
    answer:
      "Many screen readers skip or awkwardly announce stylized mathematical Unicode characters. Use fancy text for short decorative highlights, and use normal plain text for important information, links, and announcements.",
  },
];

const HOW_TO_USE_STEPS = [
  {
    numeral: "01",
    title: "Type Your Text",
    body: "Enter or paste any name, bio line, or caption up to 1,000 characters — every Unicode style updates live.",
  },
  {
    numeral: "02",
    title: "Browse Fancy Fonts",
    body: "Switch category pills, search styles, adjust preview size with Aa, or save ♡ Favorites.",
  },
  {
    numeral: "03",
    title: "Copy and Paste Anywhere",
    body: "Click any card or Copy button to copy immediately, then paste straight into Instagram, TikTok, Discord, or games.",
  },
] as const;

export default function HomePage() {
  const liveStyleTools = [
    ...getLiveToolsBySection("font-generator"),
    ...getLiveToolsBySection("text-styles"),
  ];
  const liveSocialTools = getLiveToolsBySection("social-media");
  const liveGamingTools = getLiveToolsBySection("gaming-names");
  const liveTranslatorTools = getLiveToolsBySection("text-translators");
  const liveGuides = getAllBlogPosts();

  return (
    <div className="w-full">
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} Fancy Text Generator`,
          description: HOMEPAGE_DESCRIPTION,
          path: "/",
        })}
      />
      <JsonLd data={buildFaqSchema(HOMEPAGE_FAQS)} />

      {/* Compact Purple-Indigo Gradient Hero Section (tool immediately visible above fold) */}
      <section
        aria-labelledby="hero-heading"
        data-testid="hero-band"
        className="hero-accent-band w-full text-white"
      >
        <div className="mx-auto max-w-[1280px] px-4 py-5 text-center sm:px-6 sm:py-6">
          <h1
            id="hero-heading"
            className="font-heading text-[26px] leading-[1.12] font-extrabold tracking-[-0.025em] text-white sm:text-[36px] lg:text-[40px]"
          >
            Fancy Text Generator – Make Your Text Stand Out
          </h1>

          <p className="mx-auto mt-1.5 max-w-2xl text-xs leading-relaxed text-white sm:text-sm">
            Transform ordinary text into beautiful Unicode fonts and stylish
            copy-paste text for Instagram, TikTok, Discord, gaming, and more.
          </p>
        </div>
      </section>

      {/* Live Tool-First Workspace */}
      <FancyTextGenerator toolPath="/" />

      {/* Reserved Manual Ad Slot (renders nothing pre-AdSense; fixed height when enabled) */}
      <div className="px-3 sm:px-6">
        <AdSlot placement="after-tool" />
      </div>

      {/* Phase 5 Creative Studio: Custom Style Builder & Client-Side PNG Export */}
      <div className="editorial-section-perf mx-auto max-w-[1280px] space-y-6 px-3 pb-12 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <CustomStyleBuilder />
          <PngExportTool />
        </div>
      </div>

      {/* Below-the-Tool Editorial Content Sections (~680px max width) */}
      <div className="editorial-section-perf mx-auto max-w-[680px] space-y-20 border-t border-border-subtle/80 px-4 pt-16 pb-16 sm:px-6 sm:pb-24">
        {/* How to Use — 3 clean horizontal steps */}
        <section
          id="how-to-use"
          aria-labelledby="how-to-use-heading"
          className="scroll-mt-36 space-y-8"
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
                  className="font-heading block text-4xl font-extrabold tracking-tight text-brand-primary"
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
            className="scroll-mt-36 space-y-7"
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

            {liveGamingTools.length > 0 ? (
              <div className="space-y-2">
                <h3 className="text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                  Gaming Name Generators
                </h3>
                <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                  {liveGamingTools.map((tool) => (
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

            {liveTranslatorTools.length > 0 ? (
              <div className="space-y-2">
                <h3 className="text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                  Text Translators &amp; Converters
                </h3>
                <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                  {liveTranslatorTools.map((tool) => (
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

            {liveGuides.length > 0 ? (
              <div className="space-y-2">
                <h3 className="text-[11px] font-semibold tracking-[0.08em] text-text-secondary uppercase">
                  Unicode Guides &amp; Tips
                </h3>
                <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                  {liveGuides.map((post) => (
                    <li key={post.slug}>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="group -mx-3 flex min-h-12 items-center justify-between gap-4 rounded-xl px-3 py-3.5 transition-colors hover:bg-[#F3F1FF]"
                      >
                        <div className="min-w-0">
                          <span className="block font-heading text-sm font-semibold text-text-main transition-colors group-hover:text-brand-primary sm:text-base">
                            {post.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-text-secondary sm:text-sm">
                            {post.readingTimeMinutes} min read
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
          className="scroll-mt-36 space-y-4"
        >
          <h2
            id="what-is-unicode-heading"
            className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
          >
            What Is Unicode Fancy Text?
          </h2>
          <p className="text-sm leading-[1.75] text-text-secondary sm:text-base">
            Fancy text generators do not install downloadable font files on your
            device. Instead, they map ordinary Latin letters and digits to
            specialized characters already defined in the international{" "}
            <strong className="font-semibold text-text-main">Unicode</strong>{" "}
            standard — including Mathematical Alphanumeric Symbols, Enclosed
            Alphanumerics, Small Capitals, and Fullwidth glyphs.
          </p>
          <p className="text-sm leading-[1.75] text-text-secondary sm:text-base">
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
          className="scroll-mt-36 space-y-4"
        >
          <h2
            id="compatibility-heading"
            className="font-heading text-2xl font-bold tracking-[-0.02em] text-text-main sm:text-[28px]"
          >
            Compatibility Information
          </h2>
          <p className="text-sm leading-[1.75] text-text-secondary sm:text-base">
            No Unicode style renders identically everywhere. Appearance depends
            on the viewer&apos;s operating system, installed system fonts,
            application rendering engine, and Unicode version.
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
  );
}
