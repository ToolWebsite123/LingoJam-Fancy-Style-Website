import dynamic from "next/dynamic";
import Link from "next/link";
import { Copy, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { JsonLd } from "@/components/JsonLd";
import { RelatedTools } from "@/components/RelatedTools";
import type { PlatformPreviewMode } from "@/components/PlatformPreview";

const CompatibilityChecker = dynamic(() =>
  import("@/components/CompatibilityChecker").then(
    (mod) => mod.CompatibilityChecker,
  ),
);

const CustomStyleBuilder = dynamic(() =>
  import("@/components/CustomStyleBuilder").then(
    (mod) => mod.CustomStyleBuilder,
  ),
);

const PlatformPreview = dynamic(() =>
  import("@/components/PlatformPreview").then((mod) => mod.PlatformPreview),
);

const ZalgoGlitchTool = dynamic(() =>
  import("@/components/MergedToolPanels").then((mod) => mod.ZalgoGlitchTool),
);

const MirrorReverseTool = dynamic(() =>
  import("@/components/MergedToolPanels").then(
    (mod) => mod.MirrorReverseTool,
  ),
);

const SymbolLibrary = dynamic(() =>
  import("@/components/MergedToolPanels").then((mod) => mod.SymbolLibrary),
);

const FancyGeneratorWithPreview = dynamic(() =>
  import("@/components/FancyGeneratorWithPreview").then(
    (mod) => mod.FancyGeneratorWithPreview,
  ),
);

const CursiveAlphabet = dynamic(() =>
  import("@/components/CursiveAlphabet").then((mod) => mod.CursiveAlphabet),
);

const CursiveTool = dynamic(() =>
  import("@/components/CursiveTool").then((mod) => mod.CursiveTool),
);

const InstagramBioSection = dynamic(() =>
  import("@/components/MergedToolPanels").then(
    (mod) => mod.InstagramBioSection,
  ),
);
import {
  getStyleToolConfig,
  type LiveStyleToolSlug,
} from "@/content/tools";
import type { CompatibilityTargetId } from "@/types/compatibility";

const PLATFORM_PREVIEW_BY_SLUG: Partial<
  Record<
    LiveStyleToolSlug,
    { mode: PlatformPreviewMode; compatTarget: CompatibilityTargetId }
  >
> = {
  "instagram-fonts": { mode: "instagram-caption", compatTarget: "instagram" },
  "discord-fonts": { mode: "discord-profile", compatTarget: "discord" },
  "tiktok-fonts": { mode: "tiktok-bio", compatTarget: "android" },
  "whatsapp-fonts": { mode: "whatsapp", compatTarget: "android" },
  "facebook-fonts": { mode: "facebook", compatTarget: "windows" },
  "x-fonts": { mode: "x-profile", compatTarget: "iphone" },
};
/**
 * Fancy-standard tool pages: built with the same method as the Fancy Text
 * Generator page (compact gradient hero, compact cards, prefilled demo,
 * utility strip, synced platform preview). Cursive is the first; add slugs
 * here as each next page is rebuilt.
 */
const FANCY_STANDARD_SLUGS: ReadonlySet<string> = new Set([
  "cursive-font-generator",
  "bold-font-generator",
  "italic-font-generator",
  "gothic-font-generator",
  "bubble-text-generator",
  "small-text-generator",
]);

const ITALIC_FILTER_GROUPS = [
  { id: "all", label: "All Italic", styleIds: [] },
  {
    id: "classic",
    label: "Classic Italic",
    styleIds: [
      "italic",
      "sans-italic",
      "italic-spaced",
      "sans-italic-spaced",
      "italic-caps",
      "sans-italic-caps",
      "italic-lowercase",
      "sans-italic-lowercase",
      "small-caps-italic-mix",
      "small-caps-sans-italic-mix",
      "superscript-italic-mix",
      "script",
    ],
  },
  {
    id: "bold-italic",
    label: "Bold Italic",
    styleIds: [
      "bold-italic",
      "sans-bold-italic",
      "spaced-bold-italic",
      "spaced-sans-bold-italic",
      "bold-italic-caps",
      "sans-bold-italic-caps",
      "bold-italic-lowercase",
      "sans-bold-italic-lowercase",
      "small-caps-bold-italic-mix",
      "bold-script",
      "bold-script-spaced",
      "signature-cursive",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "italic-underline",
      "italic-strike",
      "italic-double-underline",
      "italic-wavy",
      "italic-dotted",
      "italic-overline",
      "italic-slash",
      "sans-italic-underline",
      "sans-italic-strike",
      "sans-italic-double-underline",
      "sans-italic-wavy",
      "circled-italic",
      "circled-sans-italic",
      "bold-italic-underline",
      "bold-italic-strike",
      "bold-italic-double-underline",
      "bold-italic-wavy",
      "sans-bold-italic-underline",
      "sans-bold-italic-strike",
      "sparkle-italic",
      "heart-italic",
      "star-italic",
      "crown-italic",
      "royal-italic",
      "brackets-italic",
      "quote-italic",
      "flower-italic",
      "wing-italic",
      "moon-italic",
      "music-italic",
      "butterfly-italic",
      "sparkle-sans-italic",
      "heart-sans-italic",
      "star-sans-italic",
      "crown-bold-italic",
      "heart-bold-italic",
      "royal-bold-italic",
      "brackets-bold-italic",
      "bold-italic-frame",
      "quote-bold",
      "flower-bold-cursive",
      "star-bold-cursive",
    ],
  },
  {
    // Mathematical italic alphabets — widest support (compatibility "safe").
    id: "safe",
    label: "Safe only ✓",
    styleIds: ["italic", "sans-italic", "bold-italic", "sans-bold-italic"],
  },
] as const;

const BOLD_FILTER_GROUPS = [
  { id: "all", label: "All Bold", styleIds: [] },
  {
    id: "classic",
    label: "Classic Bold",
    styleIds: [
      "bold",
      "bold-sans",
      "bold-fraktur",
      "bold-script",
      "bold-spaced",
      "sans-bold-spaced",
      "bold-script-spaced",
      "spaced-bold-gothic",
      "small-caps-bold-mix",
      "bold-caps",
      "bold-sans-caps",
      "small-caps-bold-sans-mix",
      "double-struck",
      "negative-circle",
      "negative-squared",
    ],
  },
  {
    id: "italic",
    label: "Bold Italic",
    styleIds: [
      "bold-italic",
      "sans-bold-italic",
      "spaced-bold-italic",
      "spaced-sans-bold-italic",
      "bold-italic-frame",
      "bold-italic-underline",
      "quote-bold",
      "bold-italic-caps",
      "sans-bold-italic-underline",
      "sans-bold-italic-strike",
      "bold-italic-strike",
      "bold-italic-double-underline",
      "bold-italic-wavy",
      "crown-bold-italic",
      "heart-bold-italic",
      "royal-bold-italic",
      "brackets-bold-italic",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "bold-underline",
      "bold-strike",
      "bold-sans-underline",
      "bold-serif-strike",
      "bold-gothic-underline",
      "bold-cursive-underline",
      "bold-cursive-strike",
      "bold-double-underline",
      "bold-overline",
      "bold-wavy",
      "bold-dotted",
      "star-bold",
      "crown-bold",
      "sparkle-bold",
      "heart-bold",
      "brackets-bold",
      "arrow-bold",
      "wing-bold",
      "royal-bracket-bold",
      "flower-bold-cursive",
      "star-bold-cursive",
      "bold-script-hearts",
      "bold-sans-double-underline",
      "bold-sans-wavy",
      "bold-sans-slash",
      "bold-serif-overline",
      "bold-serif-dotted",
      "bold-gothic-strike",
      "bold-gothic-double-underline",
      "bold-script-double-underline",
      "bold-script-wavy",
      "star-bold-sans",
      "sparkle-bold-sans",
      "wing-bold-sans",
      "flower-bold-sans",
      "music-bold",
      "lightning-bold-sans",
      "diamond-bold",
      "circled-bold",
      "superscript-bold-mix",
    ],
  },
  {
    // Mathematical bold alphabets — widest support (compatibility "safe").
    id: "safe",
    label: "Safe only ✓",
    styleIds: ["bold", "bold-sans", "bold-italic", "sans-bold-italic"],
  },
] as const;

const CURSIVE_FILTER_GROUPS = [
  { id: "all", label: "All Cursive", styleIds: [] },
  {
    id: "classic",
    label: "Classic Script",
    styleIds: [
      "script",
      "cursive-caps",
      "cursive-lowercase",
      "spaced-script",
      "wide-spaced-cursive",
      "swash-cursive",
      "cherokee-fancy",
      "curvy-squiggle",
      "small-caps-cursive-mix",
      "superscript-cursive-mix",
      "underlined-script",
      "double-underline-cursive",
      "overline-cursive",
      "wavy-cursive",
      "dotted-cursive",
      "cursive-strike",
      "cursive-slash",
      "circled-cursive",
    ],
  },
  {
    id: "bold",
    label: "Bold Cursive",
    styleIds: [
      "bold-script",
      "bold-cursive-caps",
      "bold-cursive-lowercase",
      "bold-script-spaced",
      "wide-spaced-bold-cursive",
      "small-caps-bold-cursive-mix",
      "bold-cursive-underline",
      "bold-script-double-underline",
      "bold-cursive-overline",
      "bold-script-wavy",
      "bold-cursive-dotted",
      "bold-cursive-strike",
      "bold-cursive-slash",
      "circled-bold-cursive",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "signature-cursive",
      "cursive-sparkle",
      "sparkles-cursive",
      "sparkle-bold-cursive",
      "aesthetic-cursive",
      "bold-script-hearts",
      "heart-cursive",
      "red-heart-cursive",
      "soft-heart-cursive",
      "flower-cursive",
      "flower-bold-cursive",
      "blossom-cursive",
      "leaf-cursive",
      "star-cursive",
      "star-bold-cursive",
      "starlight-cursive",
      "moon-cursive",
      "moon-bold-cursive",
      "crown-cursive",
      "crown-bold-cursive",
      "butterfly-cursive",
      "butterfly-bold-cursive",
      "wing-cursive",
      "royal-cursive",
      "royal-script",
      "brackets-cursive",
      "brackets-script",
      "quote-cursive",
      "quote-bold-cursive",
      "music-cursive",
      "music-bold-cursive",
      "cloud-cursive",
      "diamond-cursive",
      "lightning-cursive",
      "arrow-cursive",
      "cursive-ribbon",
    ],
  },
  {
    // Bold-script based styles use the contiguous Mathematical Bold Script
    // block — the most widely supported cursive glyphs.
    id: "safe",
    label: "Safe only ✓",
    styleIds: ["bold-script", "bold-script-spaced", "signature-cursive"],
  },
] as const;


const GOTHIC_FILTER_GROUPS = [
  { id: "all", label: "All Gothic", styleIds: [] },
  {
    id: "classic",
    label: "Classic Gothic",
    styleIds: [
      "gothic",
      "gothic-spaced",
      "wide-spaced-gothic",
      "gothic-caps",
      "gothic-lowercase",
      "small-caps-gothic-mix",
      "superscript-gothic-mix",
      "alternating-gothic",
      "double-struck",
      "double-struck-spaced",
      "double-struck-caps",
      "double-struck-lowercase",
      "nordic-runic",
      "spaced-runic",
    ],
  },
  {
    id: "bold",
    label: "Bold Gothic",
    styleIds: [
      "bold-fraktur",
      "spaced-bold-gothic",
      "wide-spaced-bold-gothic",
      "bold-gothic-caps",
      "bold-gothic-lowercase",
      "small-caps-bold-gothic-mix",
      "superscript-bold-gothic-mix",
      "alternating-bold-gothic",
      "bold-gothic-initial",
      "gothic-mixed",
      "blackletter-outline-mix",
      "runic-gothic-mix",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "gothic-underline",
      "gothic-strike",
      "gothic-double-underline",
      "gothic-wavy",
      "gothic-dotted",
      "gothic-overline",
      "gothic-slash",
      "circled-gothic",
      "bold-gothic-underline",
      "bold-gothic-strike",
      "bold-gothic-double-underline",
      "bold-gothic-wavy",
      "bold-gothic-dotted",
      "bold-gothic-overline",
      "bold-gothic-slash",
      "circled-bold-gothic",
      "medieval-crest",
      "royal-blackletter",
      "gothic-wings",
      "dark-scroll-gothic",
      "cursed-gothic",
      "cross-gothic",
      "dagger-gothic",
      "moon-gothic",
      "sword-gothic",
      "crown-gothic",
      "brackets-gothic",
      "quote-gothic",
      "star-gothic",
      "sparkle-gothic",
      "diamond-gothic",
      "cross-bold-gothic",
      "dagger-bold-gothic",
      "moon-bold-gothic",
      "sword-bold-gothic",
      "royal-gothic",
      "brackets-bold-gothic",
      "star-bold-gothic",
      "diamond-bold-gothic",
      "skull-gothic",
    ],
  },
  {
    // Bold Fraktur is one contiguous Unicode block — widest gothic support.
    // Regular Fraktur has letterlike gaps (ℭℌℑℜℨ), so it is not "safe".
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "bold-fraktur",
      "spaced-bold-gothic",
      "bold-gothic-caps",
      "bold-gothic-lowercase",
    ],
  },
] as const;

const BUBBLE_FILTER_GROUPS = [
  { id: "all", label: "All Bubble", styleIds: [] },
  {
    id: "classic",
    label: "Classic Bubble",
    styleIds: [
      "bubble",
      "bubble-spaced",
      "wide-spaced-bubble",
      "bubble-caps",
      "bubble-lowercase",
      "bubble-alternating-case",
      "parenthesized",
      "parenthesized-spaced",
      "parenthesized-caps",
      "parenthesized-lowercase",
      "halo-circled",
      "halo-spaced",
      "sentence-case-bubble",
      "circled-bold",
      "bubble-initial",
      "black-white-bubble",
      "small-caps-bubble-mix",
    ],
  },
  {
    id: "black-square",
    label: "Black & Square",
    styleIds: [
      "negative-circle",
      "negative-circle-spaced",
      "wide-spaced-negative-circle",
      "squared",
      "squared-spaced",
      "wide-spaced-squared",
      "negative-squared",
      "negative-squared-spaced",
      "wide-spaced-negative-squared",
      "regional-indicator",
      "boxed-combining",
      "diamond-enclosed",
      "keycap-brackets",
      "lenticular-brackets",
      "alternating-black-square",
      "black-square-initial",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "bubble-underline",
      "bubble-strike",
      "bubble-double-underline",
      "bubble-wavy",
      "bubble-dotted",
      "bubble-overline",
      "bubble-slash",
      "black-bubble-underline",
      "squared-underline",
      "negative-squared-underline",
      "sparkle-bubble",
      "heart-bubble",
      "star-bubble",
      "crown-bubble",
      "royal-bubble",
      "brackets-bubble",
      "bubble-frame",
      "flower-bubble",
      "moon-bubble",
      "butterfly-bubble",
      "wing-bubble",
      "quote-bubble",
      "diamond-bubble",
      "music-bubble",
      "sparkle-black-bubble",
      "heart-black-bubble",
      "star-black-bubble",
      "crown-black-bubble",
      "royal-black-bubble",
      "brackets-black-bubble",
      "crown-squared",
      "royal-squared",
      "brackets-squared",
    ],
  },
  {
    // Plain circled letters — widest enclosed-alphabet support.
    // Squared/negative/emoji-presentation forms are risky, not safe.
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "bubble",
      "bubble-spaced",
      "wide-spaced-bubble",
      "bubble-caps",
      "bubble-lowercase",
      "bubble-alternating-case",
    ],
  },
] as const;

const SMALL_FILTER_GROUPS = [
  { id: "all", label: "All Small", styleIds: [] },
  {
    id: "superscript",
    label: "Superscript",
    styleIds: [
      "superscript",
      "tiny-text",
      "superscript-spaced",
      "wide-spaced-superscript",
      "superscript-caps",
      "superscript-lowercase",
      "superscript-alternating",
      "superscript-sentence",
      "superscript-first-letter",
      "tiny-spaced",
      "wide-spaced-tiny",
      "tiny-sentence",
      "tiny-first-letter",
      "tiny-alternating",
      "keep-capitals-superscript",
      "superscript-digits",
      "superscript-plain-digits",
      "super-sub-alternating",
      "sub-super-alternating",
      "superscript-wave",
      "tiny-dotted-space",
      "mini-superscript-mix",
    ],
  },
  {
    id: "subscript",
    label: "Subscript",
    styleIds: [
      "subscript",
      "subscript-spaced",
      "wide-spaced-subscript",
      "subscript-lowercase",
      "subscript-sentence",
      "subscript-initial",
      "subscript-title-filled",
      "subscript-filled",
      "subscript-filled-spaced",
      "tiny-subscript-mix",
      "subscript-tiny-mix",
      "subscript-digits",
      "subscript-plain-digits",
      "subscript-wave",
      "subscript-dotted-space",
      "subscript-alternating",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "tiny-sparkles",
      "superscript-underline",
      "superscript-strike",
      "superscript-double-underline",
      "superscript-wavy",
      "superscript-dotted",
      "superscript-overline",
      "superscript-slash",
      "tiny-underline",
      "tiny-strike",
      "tiny-wavy",
      "subscript-underline",
      "subscript-strike",
      "subscript-wavy",
      "sparkle-superscript",
      "heart-superscript",
      "star-superscript",
      "crown-superscript",
      "royal-superscript",
      "brackets-superscript",
      "flower-tiny",
      "moon-tiny",
      "butterfly-tiny",
      "quote-tiny",
      "music-tiny",
      "superscript-bold-mix",
      "superscript-italic-mix",
      "superscript-cursive-mix",
    ],
  },
  {
    // Most complete superscript styles — widest tiny-glyph support.
    // Subscript is a partial alphabet, so it is never "safe".
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "superscript",
      "superscript-spaced",
      "wide-spaced-superscript",
      "superscript-caps",
      "superscript-lowercase",
      "superscript-sentence",
    ],
  },
] as const;

import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildWebApplicationSchema } from "@/lib/seo/schema";
import { getStyleById } from "@/lib/unicode/registry";

interface ToolLandingPageProps {
  slug: LiveStyleToolSlug;
}

/**
 * PRD Section 11.2 — Reusable Dedicated Tool Landing Page Template.
 * Compact accent hero band, live tool workspace above the fold, and
 * Related Tools below (content-writing sections removed per owner request).
 */
export function ToolLandingPage({ slug }: ToolLandingPageProps) {
  const config = getStyleToolConfig(slug);

  const primaryStyles = config.styleIds
    .slice(0, 3)
    .map((id) => getStyleById(id))
    .filter((style): style is NonNullable<typeof style> => Boolean(style));

  const realExamples = primaryStyles.map((style, index) => {
    const sample =
      config.examplePhrases[index] ?? config.examplePhrases[0] ?? "Fancy Text";
    return {
      styleId: style.id,
      styleName: style.name,
      input: sample,
      output: style.transform(sample),
    };
  });

  const isFancyStandard = FANCY_STANDARD_SLUGS.has(slug);

  return (
    <div className={isFancyStandard ? "fancy-v3 w-full bg-bg-main" : "w-full"}>
      <JsonLd
        data={buildWebApplicationSchema({
          name: `${config.shortTitle} — ${BRAND_CONFIG.name}`,
          description: config.seoDescription,
          path: config.url,
        })}
      />

      {isFancyStandard ? (
        /* Compact gradient hero (same as Fancy Text Generator page) */
        <section
          aria-labelledby="hero-heading"
          data-testid="hero-band"
          className="fancy-hero-band relative overflow-hidden text-white"
        >
          <div
            aria-hidden="true"
            className="fancy-hero-dots pointer-events-none absolute inset-0"
          />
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
                  { label: config.shortTitle, href: config.url },
                ]}
              />
            </div>
            <div className="mx-auto mt-1.5 max-w-3xl space-y-2 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {config.styleIds.length}{" "}
                  <span className="hidden min-[420px]:inline">Copy-Paste </span>
                  Styles · 24 Image Fonts
                  <span className="hidden min-[420px]:inline">
                    {" "}
                    · No Sign-up
                  </span>
                </span>
              </span>
              <h1
                id="hero-heading"
                className="font-display text-[30px] leading-[1.05] font-bold tracking-[-0.025em] sm:text-[44px]"
              >
                {slug === "bold-font-generator"
                  ? "Bold Font"
                  : slug === "italic-font-generator"
                    ? "Italic Font"
                    : slug === "gothic-font-generator"
                      ? "Gothic & Old English Font"
                      : slug === "bubble-text-generator"
                        ? "Bubble Text"
                        : slug === "small-text-generator"
                          ? "Small Text"
                          : "Cursive Font"}{" "}
                <span className="fancy-gradient-word">Generator</span>
              </h1>
              <p className="mx-auto max-w-xl text-[13px] leading-snug text-white/85 sm:text-[15px]">
                {config.intro}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5 text-xs font-semibold sm:gap-2">
                {[
                  { icon: Zap, label: "Instant preview" },
                  { icon: Copy, label: "One-click copy" },
                  { icon: ShieldCheck, label: "100% free" },
                ].map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[11px] whitespace-nowrap text-white backdrop-blur-sm sm:gap-1.5 sm:px-2.5 sm:text-xs"
                  >
                    <Icon
                      className="h-3.5 w-3.5 text-[#FFD7E6]"
                      aria-hidden="true"
                    />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Compact Accent Hero Band */}
          <section
            aria-labelledby="hero-heading"
            className="hero-accent-band w-full text-white"
          >
            <div className="mx-auto max-w-[1280px] px-4 py-5 text-center sm:px-6 sm:py-6">
              <h1
                id="hero-heading"
                className="font-heading text-[26px] leading-[1.12] font-extrabold tracking-[-0.025em] text-white sm:text-[36px] lg:text-[40px]"
              >
                {config.h1}
              </h1>
              <p className="mx-auto mt-1.5 max-w-2xl text-xs leading-relaxed text-white sm:text-sm">
                {config.intro}
              </p>
            </div>
          </section>

          {/* Clean Breadcrumb Bar */}
          <div className="mx-auto max-w-[1280px] px-3 pt-3 sm:px-6">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: config.shortTitle, href: config.url },
              ]}
            />
          </div>
        </>
      )}

      {/* Live Tool Workspace — merged/differentiated pages get dedicated panels */}
      {slug === "cursive-font-generator" ||
      slug === "bold-font-generator" ||
      slug === "italic-font-generator" ||
      slug === "gothic-font-generator" ||
      slug === "bubble-text-generator" ||
      slug === "small-text-generator" ? (
        <CursiveTool
          styleIds={config.styleIds}
          toolPath={config.url}
          inputPlaceholder={config.inputPlaceholder}
          curatedTitle={config.shortTitle}
          curatedFilterGroups={
            slug === "bold-font-generator"
              ? BOLD_FILTER_GROUPS
              : slug === "italic-font-generator"
                ? ITALIC_FILTER_GROUPS
                : slug === "gothic-font-generator"
                  ? GOTHIC_FILTER_GROUPS
                  : slug === "bubble-text-generator"
                    ? BUBBLE_FILTER_GROUPS
                    : slug === "small-text-generator"
                      ? SMALL_FILTER_GROUPS
                      : CURSIVE_FILTER_GROUPS
          }
          variant={
            slug === "bold-font-generator"
              ? "bold"
              : slug === "italic-font-generator"
                ? "italic"
                : slug === "gothic-font-generator"
                  ? "gothic"
                  : slug === "bubble-text-generator"
                    ? "bubble"
                    : slug === "small-text-generator"
                      ? "small"
                      : "cursive"
          }
        />
      ) : isFancyStandard ? (
        <FancyGeneratorWithPreview
          styleIds={config.styleIds}
          toolPath={config.url}
          defaultInputText="Hello Beautiful"
          inputPlaceholder={config.inputPlaceholder}
          curatedTitle={config.shortTitle}
          initialPreviewStyleId="bold-script"
          showUtilityStrip
          showSearch
          curatedFilterGroups={CURSIVE_FILTER_GROUPS}
          initialVisibleCount={20}
        />
      ) : slug === "zalgo-text-generator" ? (
        <ZalgoGlitchTool placeholder={config.inputPlaceholder} />
      ) : slug === "mirror-text-generator" ? (
        <MirrorReverseTool placeholder={config.inputPlaceholder} />
      ) : slug === "fancy-symbols" ? (
        <SymbolLibrary />
      ) : (
        <FancyTextGenerator
          styleIds={config.styleIds}
          inputPlaceholder={config.inputPlaceholder}
          curatedTitle={config.shortTitle}
          toolPath={config.url}
        />
      )}

      {slug === "cursive-font-generator" ? (
        <CursiveAlphabet />
      ) : slug === "bold-font-generator" ? (
        <CursiveAlphabet variant="bold" />
      ) : slug === "italic-font-generator" ? (
        <CursiveAlphabet variant="italic" />
      ) : slug === "gothic-font-generator" ? (
        <CursiveAlphabet variant="gothic" />
      ) : slug === "bubble-text-generator" ? (
        <CursiveAlphabet variant="bubble" />
      ) : slug === "small-text-generator" ? (
        <CursiveAlphabet variant="small" />
      ) : null}

      {/* Small Text <-> Small Caps cross-link (differentiated pages) */}
      {slug === "small-text-generator" ? (
        <p className="mx-auto max-w-[1000px] px-3 pb-8 text-center text-sm text-text-secondary sm:px-6">
          Looking for small capitals instead?{" "}
          <Link
            href="/small-caps-generator"
            className="font-semibold text-brand-primary hover:underline"
          >
            Try Small Caps Generator →
          </Link>
        </p>
      ) : slug === "small-caps-generator" ? (
        <p className="mx-auto max-w-[1000px] px-3 pb-8 text-center text-sm text-text-secondary sm:px-6">
          Looking for superscript?{" "}
          <Link
            href="/small-text-generator"
            className="font-semibold text-brand-primary hover:underline"
          >
            Try Small Text →
          </Link>
        </p>
      ) : null}

      {/* Instagram Bio Fonts section (merged from the old bio page) */}
      {slug === "instagram-fonts" ? <InstagramBioSection /> : null}

      {/* Platform Preview & Honest Compatibility Checker on Platform Tool Pages (PRD Section 5.1 & 5.2) */}
      {PLATFORM_PREVIEW_BY_SLUG[slug] ? (
        <div className="mx-auto max-w-[1280px] space-y-6 px-3 pb-10 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PlatformPreview
              defaultPlatform={PLATFORM_PREVIEW_BY_SLUG[slug]!.mode}
              initialText={config.examplePhrases[0] ?? "LingoJam Studio"}
            />
            <CompatibilityChecker
              defaultTarget={PLATFORM_PREVIEW_BY_SLUG[slug]!.compatTarget}
              initialText={realExamples[0]?.output ?? "𝐋𝐢𝐧𝐠𝐨𝐉𝐚𝐦"}
            />
          </div>
        </div>
      ) : null}

      {slug === "decorated-text-generator" ? (
        <div className="mx-auto max-w-[1000px] px-3 pb-10 sm:px-6">
          <CustomStyleBuilder />
        </div>
      ) : null}

      {/* Related Live Tools */}
      <RelatedTools urls={config.relatedToolUrls} excludeUrl={config.url} />
    </div>
  );
}
