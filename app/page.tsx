import type { Metadata } from "next";
import {
  CheckCircle2,
  Globe2,
  Layers,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { FAQSection } from "@/components/FAQSection";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { STYLE_CATEGORIES } from "@/lib/constants/categories";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildFaqSchema,
  buildWebApplicationSchema,
  type FaqEntry,
} from "@/lib/seo/schema";
import {
  getCategoryCounts,
  getStylesByCategory,
  TEXT_STYLES,
} from "@/lib/unicode/registry";

const HOMEPAGE_TITLE = `Fancy Text Generator – Create Stylish Unicode Text | ${BRAND_CONFIG.name}`;
const HOMEPAGE_DESCRIPTION =
  "Transform normal text into bold, cursive, gothic, bubble, aesthetic and decorated Unicode styles instantly. Copy with one click directly in your browser.";

export const metadata: Metadata = buildPageMetadata({
  title: HOMEPAGE_TITLE,
  description: HOMEPAGE_DESCRIPTION,
  path: "/",
});

const HOMEPAGE_FAQS: readonly FaqEntry[] = [
  {
    question: "Are these real downloadable fonts or Unicode characters?",
    answer:
      "They are standard Unicode characters — not downloadable font files. Because social media apps and games let you paste Unicode text characters, these styled glyphs stay styled after you copy and paste them into bios, captions, chats, and nicknames.",
  },
  {
    question: "Where does my text go when I type into the generator?",
    answer:
      "Nowhere. Every transformation runs 100% inside your own web browser with zero server calls, so your text is never transmitted to or stored on a backend server.",
  },
  {
    question: "Why do some fancy letters show up as boxes on certain devices?",
    answer:
      "Each operating system, browser, and app ships with its own built-in Unicode font coverage. If a device does not include a glyph for a newer or ornate Unicode code point, it displays a fallback box (often called tofu). Always preview your pasted text inside the target app.",
  },
  {
    question: "Does fancy bold or cursive text work for Urdu or Arabic letters?",
    answer:
      "Unicode mathematical bold, cursive, and gothic alphabets were defined by the Unicode Consortium for Latin (English) letters only. When you enter Urdu or Arabic text, our engine preserves your original letters intact and lets you frame them with decorative borders and symbols.",
  },
  {
    question: "Is fancy Unicode text accessible to screen readers?",
    answer:
      "Many screen readers skip or awkwardly announce mathematical Unicode letters. Use fancy text for short decorative highlights, and use normal plain text for important information, links, and accessibility-critical text.",
  },
];

const HOW_TO_STEPS = [
  {
    step: "01",
    title: "Enter or paste your text",
    description:
      "Type up to 1,000 characters in the input box, paste from your clipboard, or click Example to load a sample phrase.",
  },
  {
    step: "02",
    title: "Filter by typography category",
    description:
      "Switch between Bold, Cursive, Gothic, Bubble, Small Text, Aesthetic, Decorative, Glitch, Symbols, and Special styles.",
  },
  {
    step: "03",
    title: "Copy with a single click",
    description:
      "Click Copy on any individual style card — or use Copy All to copy every style in your currently active tab.",
  },
  {
    step: "04",
    title: "Paste anywhere you like",
    description:
      "Paste directly into Instagram bios, Discord nicknames, TikTok captions, WhatsApp messages, or supported gaming profiles.",
  },
] as const;

export default function HomePage() {
  const popularStyles = getStylesByCategory("popular").slice(0, 6);
  const categoryCounts = getCategoryCounts();
  const visibleCategories = STYLE_CATEGORIES.filter((cat) => cat.id !== "all");

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${BRAND_CONFIG.name} Fancy Text Generator`,
          description: HOMEPAGE_DESCRIPTION,
          path: "/",
        })}
      />
      <JsonLd data={buildFaqSchema(HOMEPAGE_FAQS)} />

      {/* PRD Section 3.1 — Hero Section with immediate generator above the fold */}
      <section aria-labelledby="hero-heading" className="space-y-8">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-primary/35 bg-brand-primary/10 px-3.5 py-1 text-xs font-medium text-purple-200">
            <Sparkles className="h-3.5 w-3.5 text-accent-blue" aria-hidden="true" />
            <span>
              {TEXT_STYLES.length} instant Unicode styles · 100% browser-side
            </span>
          </div>

          <h1
            id="hero-heading"
            className="font-heading text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl lg:text-5xl"
          >
            Fancy Text Generator – Create Stylish Text Instantly
          </h1>

          <p className="text-base leading-relaxed text-text-secondary sm:text-lg">
            Transform your normal text into beautiful fancy, aesthetic and
            Unicode styles. Choose your favourite design, copy it and use it
            anywhere.
          </p>
        </div>

        <FancyTextGenerator />
      </section>

      {/* PRD Section 3.6 #1 — Popular Font Styles */}
      <section
        id="popular-styles"
        aria-labelledby="popular-styles-heading"
        className="space-y-6"
      >
        <div className="space-y-2">
          <h2
            id="popular-styles-heading"
            className="font-heading text-2xl font-bold tracking-tight text-text-main sm:text-3xl"
          >
            Popular Font Styles
          </h2>
          <p className="max-w-2xl text-sm text-text-secondary sm:text-base">
            A quick look at the most widely used Unicode styles generated right
            inside {BRAND_CONFIG.name}.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularStyles.map((style) => (
            <div
              key={style.id}
              className="rounded-2xl border border-border-subtle bg-bg-card p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-base font-semibold text-text-main">
                  {style.name}
                </h3>
                <span className="rounded-md border border-border-subtle bg-bg-secondary px-2 py-0.5 text-[11px] font-medium text-text-secondary capitalize">
                  {style.category.replace("-", " ")}
                </span>
              </div>
              <p className="font-unicode-preview mt-3 rounded-xl border border-border-subtle/70 bg-bg-main/70 px-3.5 py-2.5 text-lg text-text-main">
                {style.example}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                {style.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* PRD Section 3.6 #2 — Explore Text Categories */}
      <section
        id="explore-categories"
        aria-labelledby="explore-categories-heading"
        className="space-y-6"
      >
        <div className="space-y-2">
          <h2
            id="explore-categories-heading"
            className="font-heading text-2xl font-bold tracking-tight text-text-main sm:text-3xl"
          >
            Explore Text Categories
          </h2>
          <p className="max-w-2xl text-sm text-text-secondary sm:text-base">
            Every category below is powered by our central Unicode style
            registry with exact live counts.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map((category) => (
            <div
              key={category.id}
              className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-secondary/80 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-base font-semibold text-text-main">
                  {category.label}
                </h3>
                <span className="rounded-full border border-border-strong bg-bg-card px-2.5 py-0.5 text-xs font-medium text-accent-blue tabular-nums">
                  {categoryCounts[category.id]} styles
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary sm:text-sm">
                {category.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* PRD Section 3.6 #7 — How to Use the Generator */}
      <section
        id="how-to-use"
        aria-labelledby="how-to-use-heading"
        className="space-y-6"
      >
        <div className="space-y-2">
          <h2
            id="how-to-use-heading"
            className="font-heading text-2xl font-bold tracking-tight text-text-main sm:text-3xl"
          >
            How to Use the Generator
          </h2>
          <p className="max-w-2xl text-sm text-text-secondary sm:text-base">
            Create copy-and-paste styled text in seconds — no downloads, no
            sign-up, and no server delays.
          </p>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_TO_STEPS.map((item) => (
            <li
              key={item.step}
              className="rounded-2xl border border-border-subtle bg-bg-card p-5"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-primary/15 font-heading text-xs font-bold text-brand-primary">
                {item.step}
              </span>
              <h3 className="mt-3 font-heading text-base font-semibold text-text-main">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* PRD Section 3.6 #8 & #9 — What Is Unicode Fancy Text? & Compatibility Information */}
      <section
        id="what-is-unicode"
        aria-labelledby="what-is-unicode-heading"
        className="grid gap-6 lg:grid-cols-2"
      >
        <article className="space-y-4 rounded-2xl border border-border-subtle bg-bg-secondary/80 p-6">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/15 text-brand-primary">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2
            id="what-is-unicode-heading"
            className="font-heading text-2xl font-bold tracking-tight text-text-main"
          >
            What Is Unicode Fancy Text?
          </h2>
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
            Fancy text generators do not install real font files onto your phone
            or computer. Instead, they map standard Latin letters and numbers to
            specialized symbols already defined in the international{" "}
            <strong className="font-semibold text-text-main">Unicode</strong>{" "}
            standard — such as Mathematical Alphanumeric Symbols, Enclosed
            Alphanumerics, Small Capitals, and Fullwidth characters.
          </p>
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
            Because those symbols are ordinary text characters, you can paste
            them directly into apps that do not normally allow custom fonts. Our
            engine iterates by Unicode grapheme clusters so emoji, surrogate
            pairs, whitespace, and punctuation are never corrupted.
          </p>
        </article>

        <article
          id="compatibility"
          className="space-y-4 rounded-2xl border border-border-subtle bg-bg-secondary/80 p-6"
        >
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-blue/15 text-accent-blue">
            <Globe2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-text-main">
            Compatibility Information
          </h2>
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
            No Unicode style works identically on every device. How a character
            looks depends on the viewer&apos;s operating system, installed
            system fonts, app rendering engine, and Unicode version.
          </p>
          <ul className="space-y-2.5 text-sm text-text-secondary">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <span>
                <strong className="text-text-main">Latin letters:</strong>{" "}
                Bold, Italic, Cursive, Gothic, Bubble, and Monospace styles map
                English A–Z / a–z characters cleanly.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Zap
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-blue"
                aria-hidden="true"
              />
              <span>
                <strong className="text-text-main">
                  Urdu, Arabic &amp; other scripts:
                </strong>{" "}
                Original characters are always preserved unchanged. Use
                Decorative and Symbol styles to frame them cleanly.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                aria-hidden="true"
              />
              <span>
                <strong className="text-text-main">Accessibility note:</strong>{" "}
                Screen readers often cannot pronounce stylized Unicode letters
                normally — use the Copy Plain Text button whenever clarity
                matters most.
              </span>
            </li>
          </ul>
        </article>
      </section>

      {/* PRD Section 3.6 #10 — Frequently Asked Questions */}
      <FAQSection items={HOMEPAGE_FAQS} />
    </div>
  );
}
