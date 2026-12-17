import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Copy, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BRAND_NAME } from "@/lib/site-config";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { JsonLd } from "@/components/JsonLd";
import { RelatedTools } from "@/components/RelatedTools";
import type { PlatformPreviewMode } from "@/components/PlatformPreview";

const CompatibilityChecker = dynamic(() =>
  import("@/components/CompatibilityChecker").then(
    (mod) => mod.CompatibilityChecker,
  ),
);

const PlatformPreview = dynamic(() =>
  import("@/components/PlatformPreview").then((mod) => mod.PlatformPreview),
);

const SymbolsTool = dynamic(() =>
  import("@/components/SymbolsTool").then((mod) => mod.SymbolsTool),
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

import {
  getStyleToolConfig,
  type LiveStyleToolSlug,
} from "@/content/tools";
import type { CompatibilityTargetId } from "@/types/compatibility";
import { UPSIDE_DOWN_FILTER_GROUPS } from "@/lib/upsidedown/groups";
import { ZALGO_FILTER_GROUPS } from "@/lib/zalgo/groups";
import { VAPORWAVE_FILTER_GROUPS } from "@/lib/vaporwave/groups";
import { MIRROR_FILTER_GROUPS } from "@/lib/mirror/groups";
import { DECORATED_FILTER_GROUPS } from "@/lib/decorated/groups";
import { SYMBOL_COUNT } from "@/lib/symbols/count";

const PLATFORM_PREVIEW_BY_SLUG: Partial<
  Record<
    LiveStyleToolSlug,
    { mode: PlatformPreviewMode; compatTarget: CompatibilityTargetId }
  >
> = {};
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
  "small-caps-generator",
  "monospace-font-generator",
  "instagram-fonts",
  "discord-fonts",
  "tiktok-fonts",
  "whatsapp-fonts",
  "facebook-fonts",
  "x-fonts",
  "upside-down-text",
  "fancy-symbols",
  "zalgo-text-generator",
  "vaporwave-text-generator",
  "mirror-text-generator",
  "decorated-text-generator",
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
      "italic-alternating-mix",
      "italic-word-alternating",
      "italic-initial-mix",
      "italic-angle-brackets",
      "italic-leaf-words",
      "italic-dot-join",
      "italic-star-join",
      "italic-heart-join",
      "italic-dash-join",
      "italic-wide-join",
      "italic-caps-alternating",
      "italic-sentence-mix"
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
      "italic-reverse-alternating",
      "italic-bold-word-alternating",
      "italic-bold-initial-mix",
      "sans-italic-round-brackets",
      "sans-italic-quote-words",
      "sans-italic-bullet-join",
      "sans-italic-wave-join",
      "sans-italic-spark-join",
      "sans-italic-slash-join",
      "sans-italic-wide-join",
      "italic-bold-caps-alternating",
      "italic-bold-sentence-mix"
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
      "italic-seagull",
      "italic-double-overline",
      "italic-tilde-top",
      "italic-dot-top",
      "italic-breve-top",
      "italic-hat-top",
      "italic-ring-top",
      "italic-macron-top",
      "italic-boxed-square",
      "sans-italic-seagull",
      "sans-italic-double-overline",
      "sans-italic-tilde-top",
      "sans-italic-dot-top",
      "sans-italic-breve-top",
      "sans-italic-hat-top",
      "sans-italic-ring-top",
      "sans-italic-macron-top",
      "sans-italic-boxed-square"
    ],
  },
  {
    id: "framed",
    label: "Framed Italic",
    styleIds: [
      "italic-leaf-frame",
      "italic-wind-frame",
      "italic-wave-frame",
      "italic-feather-frame",
      "italic-quote-frame",
      "italic-poem-frame",
      "italic-breeze-frame",
      "italic-stream-frame",
      "italic-cloud-frame",
      "italic-rain-frame",
      "italic-book-frame",
      "italic-pen-frame",
      "sans-italic-silk-frame",
      "sans-italic-drift-frame",
      "sans-italic-petal-frame",
      "sans-italic-mist-frame",
      "sans-italic-echo-frame",
      "sans-italic-swirl-frame",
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
      "bold-alternating-mix",
      "bold-word-alternating",
      "bold-initial-mix",
      "bold-angle-brackets",
      "bold-fire-words",
      "bold-dot-join",
      "bold-star-join",
      "bold-heart-join",
      "bold-dash-join",
      "bold-wide-join",
      "bold-caps-alternating",
      "bold-sentence-mix"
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
      "bold-reverse-alternating",
      "bold-bold-word-alternating",
      "bold-bold-initial-mix",
      "bold-sans-square-brackets",
      "bold-sans-star-words",
      "bold-sans-bullet-join",
      "bold-sans-wave-join",
      "bold-sans-spark-join",
      "bold-sans-slash-join",
      "bold-sans-wide-join",
      "bold-bold-caps-alternating",
      "bold-bold-sentence-mix"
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
      "bold-seagull",
      "bold-double-overline",
      "bold-tilde-top",
      "bold-dot-top",
      "bold-breve-top",
      "bold-hat-top",
      "bold-ring-top",
      "bold-macron-top",
      "bold-boxed-square",
      "bold-sans-seagull",
      "bold-sans-double-overline",
      "bold-sans-tilde-top",
      "bold-sans-dot-top",
      "bold-sans-breve-top",
      "bold-sans-hat-top",
      "bold-sans-ring-top",
      "bold-sans-macron-top",
      "bold-sans-boxed-square"
    ],
  },
  {
    id: "framed",
    label: "Framed Bold",
    styleIds: [
      "bold-fire-frame",
      "bold-power-frame",
      "bold-shield-frame",
      "bold-trophy-frame",
      "bold-muscle-frame",
      "bold-rocket-frame",
      "bold-target-frame",
      "bold-gem-frame",
      "bold-king-frame",
      "bold-queen-frame",
      "bold-double-bar-frame",
      "bold-block-frame",
      "bold-sans-chevron-frame",
      "bold-sans-arrow-frame",
      "bold-sans-burst-frame",
      "bold-sans-mega-frame",
      "bold-sans-heavy-frame",
      "bold-sans-star-bar-frame",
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
      "cursive-alternating-mix",
      "cursive-word-alternating",
      "cursive-initial-mix",
      "script-angle-brackets",
      "script-heart-words",
      "script-dot-join",
      "script-star-join",
      "script-heart-join",
      "script-dash-join",
      "script-wide-join",
      "cursive-caps-alternating",
      "cursive-sentence-mix"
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
      "cursive-reverse-alternating",
      "cursive-bold-word-alternating",
      "cursive-bold-initial-mix",
      "bold-script-round-brackets",
      "bold-script-flower-words",
      "bold-script-bullet-join",
      "bold-script-wave-join",
      "bold-script-spark-join",
      "bold-script-slash-join",
      "bold-script-wide-join",
      "cursive-bold-caps-alternating",
      "cursive-bold-sentence-mix"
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
      "script-seagull",
      "script-double-overline",
      "script-tilde-top",
      "script-dot-top",
      "script-breve-top",
      "script-hat-top",
      "script-ring-top",
      "script-macron-top",
      "script-boxed-square",
      "bold-script-seagull",
      "bold-script-double-overline",
      "bold-script-tilde-top",
      "bold-script-dot-top",
      "bold-script-breve-top",
      "bold-script-hat-top",
      "bold-script-ring-top",
      "bold-script-macron-top",
      "bold-script-boxed-square"
    ],
  },
  {
    id: "framed",
    label: "Framed Script",
    styleIds: [
      "script-blossom-frame",
      "script-petal-frame",
      "script-stardust-frame",
      "script-ribbon-frame",
      "script-lace-frame",
      "script-pearl-frame",
      "script-velvet-frame",
      "script-garden-frame",
      "script-dream-frame",
      "script-angel-frame",
      "script-rose-frame",
      "script-tulip-frame",
      "bold-script-bow-frame",
      "bold-script-swan-frame",
      "bold-script-fairy-frame",
      "bold-script-vintage-frame",
      "bold-script-scroll-frame",
      "bold-script-quill-frame",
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
      "gothic-alternating-mix",
      "gothic-word-alternating",
      "gothic-initial-mix",
      "gothic-angle-brackets",
      "gothic-cross-words",
      "gothic-dot-join",
      "gothic-star-join",
      "gothic-heart-join",
      "gothic-dash-join",
      "gothic-wide-join",
      "gothic-caps-alternating",
      "gothic-sentence-mix"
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
      "gothic-reverse-alternating",
      "gothic-bold-word-alternating",
      "gothic-bold-initial-mix",
      "bold-gothic-iron-brackets",
      "bold-gothic-skull-words",
      "bold-gothic-bullet-join",
      "bold-gothic-wave-join",
      "bold-gothic-spark-join",
      "bold-gothic-slash-join",
      "bold-gothic-wide-join",
      "gothic-bold-caps-alternating",
      "gothic-bold-sentence-mix"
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
      "gothic-seagull",
      "gothic-double-overline",
      "gothic-tilde-top",
      "gothic-dot-top",
      "gothic-breve-top",
      "gothic-hat-top",
      "gothic-ring-top",
      "gothic-macron-top",
      "gothic-boxed-square",
      "bold-gothic-seagull",
      "bold-gothic-double-overline",
      "bold-gothic-tilde-top",
      "bold-gothic-dot-top",
      "bold-gothic-breve-top",
      "bold-gothic-hat-top",
      "bold-gothic-ring-top",
      "bold-gothic-macron-top",
      "bold-gothic-boxed-square"
    ],
  },
  {
    id: "framed",
    label: "Framed Gothic",
    styleIds: [
      "gothic-cross-frame",
      "gothic-skull-frame",
      "gothic-bat-frame",
      "gothic-castle-frame",
      "gothic-sword-frame",
      "gothic-shield-frame",
      "gothic-thorn-frame",
      "gothic-pentagram-frame",
      "gothic-raven-frame",
      "gothic-candle-frame",
      "gothic-chain-frame",
      "gothic-coffin-frame",
      "bold-gothic-dragon-frame",
      "bold-gothic-wolf-frame",
      "bold-gothic-iron-frame",
      "bold-gothic-dark-frame",
      "bold-gothic-tomb-frame",
      "bold-gothic-rune-frame",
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
      "bubble-alternating-mix",
      "bubble-word-alternating",
      "bubble-initial-mix",
      "bubble-round-brackets",
      "bubble-candy-words",
      "bubble-dot-join",
      "bubble-star-join",
      "bubble-heart-join",
      "bubble-dash-join",
      "bubble-wide-join",
      "bubble-caps-alternating",
      "bubble-sentence-mix"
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
      "bubble-reverse-alternating",
      "bubble-bold-word-alternating",
      "bubble-bold-initial-mix",
      "black-bubble-angle-brackets",
      "black-bubble-heart-words",
      "black-bubble-bullet-join",
      "black-bubble-wave-join",
      "black-bubble-spark-join",
      "black-bubble-slash-join",
      "black-bubble-wide-join",
      "bubble-bold-caps-alternating",
      "bubble-bold-sentence-mix"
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
      "bubble-seagull",
      "bubble-double-overline",
      "bubble-tilde-top",
      "bubble-dot-top",
      "bubble-breve-top",
      "bubble-hat-top",
      "bubble-ring-top",
      "bubble-macron-top",
      "bubble-boxed-square",
      "black-bubble-seagull",
      "black-bubble-double-overline",
      "black-bubble-tilde-top",
      "black-bubble-dot-top",
      "black-bubble-breve-top",
      "black-bubble-hat-top",
      "black-bubble-ring-top",
      "black-bubble-macron-top",
      "black-bubble-boxed-square"
    ],
  },
  {
    id: "framed",
    label: "Framed Bubble",
    styleIds: [
      "bubble-candy-frame",
      "bubble-lollipop-frame",
      "bubble-balloon-frame",
      "bubble-party-frame",
      "bubble-donut-frame",
      "bubble-cupcake-frame",
      "bubble-rainbow-frame",
      "bubble-smiley-frame",
      "bubble-paw-frame",
      "bubble-bear-frame",
      "bubble-pop-frame",
      "bubble-gum-frame",
      "black-bubble-dot-frame",
      "black-bubble-ring-frame",
      "black-bubble-confetti-frame",
      "black-bubble-star-pop-frame",
      "black-bubble-cherry-frame",
      "black-bubble-strawberry-frame",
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
      "small-alternating-mix",
      "small-word-alternating",
      "small-initial-mix",
      "superscript-angle-brackets",
      "superscript-heart-words",
      "superscript-dot-join",
      "superscript-star-join",
      "superscript-heart-join",
      "superscript-dash-join",
      "superscript-wide-join",
      "small-caps-alternating",
      "small-sentence-mix"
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
      "small-reverse-alternating",
      "small-bold-word-alternating",
      "small-bold-initial-mix",
      "tiny-round-brackets",
      "tiny-star-words",
      "tiny-bullet-join",
      "tiny-wave-join",
      "tiny-spark-join",
      "tiny-slash-join",
      "tiny-wide-join",
      "small-bold-caps-alternating",
      "small-bold-sentence-mix"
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
      "superscript-seagull",
      "superscript-double-overline",
      "superscript-tilde-top",
      "superscript-dot-top",
      "superscript-breve-top",
      "superscript-hat-top",
      "superscript-ring-top",
      "superscript-macron-top",
      "superscript-boxed-square",
      "tiny-seagull",
      "tiny-double-overline",
      "tiny-tilde-top",
      "tiny-dot-top",
      "tiny-breve-top",
      "tiny-hat-top",
      "tiny-ring-top",
      "tiny-macron-top",
      "tiny-boxed-square"
    ],
  },
  {
    id: "framed",
    label: "Framed Tiny",
    styleIds: [
      "superscript-mini-heart-frame",
      "superscript-mini-star-frame",
      "superscript-dot-frame",
      "superscript-pin-frame",
      "superscript-note-frame",
      "superscript-tag-frame",
      "superscript-seed-frame",
      "superscript-ant-frame",
      "superscript-bee-frame",
      "superscript-snail-frame",
      "superscript-magnify-frame",
      "superscript-key-frame",
      "tiny-button-frame",
      "tiny-mini-moon-frame",
      "tiny-spark-frame",
      "tiny-tiny-bow-frame",
      "tiny-footnote-frame",
      "tiny-asterisk-frame",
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

const SMALL_CAPS_FILTER_GROUPS = [
  { id: "all", label: "All Small Caps", styleIds: [] },
  {
    id: "classic",
    label: "Classic Small Caps",
    styleIds: [
      "small-text",
      "small-caps",
      "small-caps-spaced-all",
      "aesthetic-spaced",
      "small-caps-wide-spaced",
      "small-caps-wide-spaced-keep",
      "small-caps-sentence",
      "small-caps-title",
      "small-caps-first-word",
      "small-caps-last-word",
      "small-caps-alternating-plain",
      "small-caps-alternating-keep",
      "small-caps-word-alternating",
      "small-caps-word-alternating-plain",
      "small-caps-superscript-digits",
      "small-caps-subscript-digits",
      "small-caps-keep-superscript-digits",
      "small-caps-keep-subscript-digits",
      "small-caps-dot-join",
      "small-caps-star-join",
      "small-caps-heart-join",
      "small-caps-dash-join",
      "small-caps-bullet-join",
      "small-caps-wave-join",
      "small-caps-spark-join",
      "small-caps-slash-join",
      "small-caps-keep-dot-join",
      "small-caps-keep-star-join",
      "small-caps-keep-heart-join",
      "small-caps-keep-dash-join",
      "small-caps-keep-bullet-join",
      "small-caps-keep-wave-join",
      "small-caps-angle-brackets",
      "small-caps-round-brackets",
      "small-caps-square-brackets",
      "small-caps-quote-words",
      "small-caps-leaf-words",
      "small-caps-dot-words",
      "small-caps-spaced-dot-join",
      "small-caps-wide-join",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "small-caps-underline",
      "small-caps-strike",
      "small-caps-double-underline",
      "small-caps-wavy",
      "small-caps-dotted",
      "small-caps-overline",
      "small-caps-slash",
      "small-caps-seagull",
      "small-caps-tilde-top",
      "small-caps-dot-top",
      "small-caps-breve-top",
      "small-caps-hat-top",
      "small-caps-ring-top",
      "small-caps-macron-top",
      "small-caps-boxed-square",
      "small-caps-keep-underline",
      "small-caps-keep-strike",
      "small-caps-keep-double-underline",
      "small-caps-keep-wavy",
      "small-caps-keep-dotted",
      "small-caps-keep-overline",
      "small-caps-keep-slash",
      "small-caps-keep-seagull",
      "small-caps-keep-boxed-square",
      "small-caps-circled",
      "small-caps-keep-circled",
      "sparkle-small-caps",
      "heart-small-caps",
      "star-small-caps",
      "crown-small-caps",
      "royal-small-caps",
      "brackets-small-caps",
      "quote-small-caps",
      "flower-small-caps",
      "leaf-small-caps",
      "moon-small-caps",
      "diamond-small-caps",
      "music-small-caps",
      "butterfly-small-caps",
      "sparkle-keep-capitals",
      "heart-keep-capitals",
      "star-keep-capitals",
      "crown-keep-capitals",
      "royal-keep-capitals",
      "brackets-keep-capitals",
      "quote-keep-capitals",
      "flower-keep-capitals",
      "leaf-keep-capitals",
      "moon-keep-capitals",
      "diamond-keep-capitals",
      "music-keep-capitals",
      "butterfly-keep-capitals",
    ],
  },
  {
    id: "framed",
    label: "Framed Small Caps",
    styleIds: [
      "small-caps-bold-frame",
      "small-caps-royal-frame",
      "small-caps-queen-frame",
      "small-caps-fleur-frame",
      "small-caps-spark-frame",
      "small-caps-laurel-frame",
      "small-caps-rook-frame",
      "small-caps-dove-frame",
      "small-caps-herb-frame",
      "small-caps-crown-frame",
      "small-caps-gem-frame",
      "small-caps-scroll-frame",
      "small-caps-pen-frame",
      "small-caps-trophy-frame",
      "small-caps-star-frame",
      "small-caps-moon-frame",
      "small-caps-swan-frame",
      "small-caps-candle-frame",
      "small-caps-book-frame",
      "keep-capitals-king-frame",
      "keep-capitals-bishop-frame",
      "keep-capitals-knight-frame",
      "keep-capitals-pawn-frame",
      "keep-capitals-anchor-frame",
      "keep-capitals-scale-frame",
      "keep-capitals-column-frame",
      "keep-capitals-key-frame",
      "keep-capitals-ribbon-frame",
      "keep-capitals-pearl-frame",
      "keep-capitals-rose-frame",
      "keep-capitals-tulip-frame",
      "keep-capitals-sun-frame",
      "keep-capitals-comet-frame",
      "keep-capitals-feather-frame",
      "keep-capitals-quill-frame",
      "keep-capitals-seal-frame",
    ],
  },
  {
    // Plain small-capital alphabets — widest support (x plain, q = ǫ).
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "small-text",
      "small-caps",
      "small-caps-spaced-all",
      "aesthetic-spaced",
      "small-caps-sentence",
      "small-caps-title",
    ],
  },
] as const;

const MONOSPACE_FILTER_GROUPS = [
  { id: "all", label: "All Monospace", styleIds: [] },
  {
    id: "classic",
    label: "Classic Monospace",
    styleIds: [
      "monospace",
      "monospace-caps",
      "monospace-lowercase",
      "monospace-spaced",
      "monospace-wide-spaced",
      "monospace-sentence",
      "monospace-title",
      "monospace-first-word",
      "monospace-last-word",
      "monospace-alternating-case",
      "monospace-reverse-alternating",
      "monospace-word-alternating",
      "monospace-initial",
      "monospace-dot-join",
      "monospace-star-join",
      "monospace-heart-join",
      "monospace-dash-join",
      "monospace-bullet-join",
      "monospace-wave-join",
      "monospace-spark-join",
      "monospace-slash-join",
      "monospace-pipe-join",
      "monospace-underscore-join",
      "monospace-colon-join",
      "monospace-angle-brackets",
      "monospace-round-brackets",
      "monospace-square-brackets",
      "monospace-curly-brackets",
      "monospace-quote-words",
      "monospace-code-words",
      "monospace-bracket-words",
      "monospace-angle-words",
      "monospace-spaced-dot-join",
      "monospace-wide-join",
      "monospace-caps-spaced",
      "monospace-lower-spaced",
    ],
  },
  {
    id: "fullwidth",
    label: "Fullwidth",
    styleIds: [
      "fullwidth",
      "fullwidth-caps",
      "fullwidth-lowercase",
      "fullwidth-spaced",
      "fullwidth-wide-spaced",
      "fullwidth-sentence",
      "fullwidth-title",
      "fullwidth-first-word",
      "fullwidth-last-word",
      "fullwidth-alternating-case",
      "fullwidth-reverse-alternating",
      "fullwidth-word-alternating",
      "fullwidth-initial",
      "fullwidth-dot-join",
      "fullwidth-star-join",
      "fullwidth-dash-join",
      "fullwidth-pipe-join",
      "fullwidth-slash-join",
      "fullwidth-angle-brackets",
      "fullwidth-round-brackets",
      "fullwidth-square-brackets",
      "fullwidth-quote-words",
      "fullwidth-bracket-words",
      "mono-fullwidth-alternating",
      "fullwidth-mono-alternating",
      "mono-fullwidth-word-alternating",
      "fullwidth-mono-initial",
      "mono-fullwidth-initial",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "monospace-underline",
      "monospace-strike",
      "monospace-double-underline",
      "monospace-wavy",
      "monospace-dotted",
      "monospace-overline",
      "monospace-slash",
      "monospace-seagull",
      "monospace-tilde-top",
      "monospace-dot-top",
      "monospace-breve-top",
      "monospace-hat-top",
      "monospace-ring-top",
      "monospace-macron-top",
      "monospace-boxed-square",
      "monospace-circled",
      "monospace-boxed-diamond",
      "monospace-boxed-triangle",
      "fullwidth-underline",
      "fullwidth-strike",
      "fullwidth-double-underline",
      "fullwidth-wavy",
      "fullwidth-dotted",
      "fullwidth-overline",
      "fullwidth-slash",
      "fullwidth-seagull",
      "fullwidth-tilde-top",
      "fullwidth-dot-top",
      "monospace-caps-underline",
      "fullwidth-caps-underline",
      "monospace-caps-strike",
      "fullwidth-caps-strike",
      "monospace-caps-overline",
      "fullwidth-caps-overline",
      "monospace-caps-boxed-square",
      "fullwidth-caps-boxed-square",
      "monospace-caps-circled",
      "fullwidth-caps-circled",
    ],
  },
  {
    id: "framed",
    label: "Framed Terminal",
    styleIds: [
      "monospace-terminal-prompt",
      "monospace-code-comment",
      "monospace-hash-frame",
      "monospace-shell-dollar",
      "monospace-double-arrow",
      "monospace-code-brackets",
      "monospace-curly-code",
      "monospace-angle-code",
      "monospace-block-comment",
      "monospace-html-comment",
      "monospace-equals-frame",
      "monospace-dash-frame",
      "monospace-underscore-frame",
      "monospace-star-code",
      "monospace-backtick-code",
      "monospace-pipe-frame",
      "monospace-colon-frame",
      "monospace-semicolon-frame",
      "monospace-at-frame",
      "monospace-percent-frame",
      "monospace-ampersand-frame",
      "monospace-plus-frame",
      "monospace-tilde-frame",
      "monospace-caret-frame",
      "monospace-slash-frame",
      "monospace-double-paren",
      "monospace-double-square",
      "monospace-double-curly",
    ],
  },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "monospace",
      "monospace-caps",
      "monospace-lowercase",
      "monospace-spaced",
      "monospace-sentence",
      "monospace-title",
      "fullwidth",
    ],
  },
] as const;

const DISCORD_FILTER_GROUPS = [
  { id: "all", label: "All Discord", styleIds: [] },
  {
    id: "gaming",
    label: "Gaming",
    styleIds: [
      "gaming-thunder",
      "gaming-warrior",
      "gaming-sniper",
      "gaming-crown-frame",
      "gaming-royal-frame",
      "gaming-god-tag",
      "gaming-pharaoh-wings",
      "katana-frame",
      "symbol-blade",
      "bold-fire-frame",
      "bold-power-frame",
      "bold-rocket-frame",
      "bold-shield-frame",
      "bold-target-frame",
      "bold-trophy-frame",
      "bold-king-frame",
      "lightning-bold-sans",
      "monospace-terminal-prompt",
      "monospace-shell-dollar",
      "cyber-glitch",
      "phantom-glitch",
      "static-wave",
    ],
  },
  {
    id: "gothic",
    label: "Gothic",
    styleIds: [
      "gothic",
      "bold-fraktur",
      "gothic-caps",
      "bold-gothic-caps",
      "gothic-spaced",
      "spaced-bold-gothic",
      "gothic-skull-frame",
      "skull-gothic",
      "sword-gothic",
      "sword-bold-gothic",
      "cross-gothic",
      "dagger-gothic",
      "gothic-bat-frame",
      "gothic-castle-frame",
      "gothic-chain-frame",
      "gothic-raven-frame",
      "gothic-sword-frame",
      "royal-gothic",
      "cursed-gothic",
      "medieval-crest",
      "nordic-runic",
      "runic-gothic-mix",
    ],
  },
  {
    id: "bold",
    label: "Bold",
    styleIds: [
      "bold",
      "bold-sans",
      "bold-italic",
      "sans-bold-italic",
      "italic",
      "sans-italic",
      "clean-sans",
      "bold-caps",
      "bold-sans-caps",
      "bold-spaced",
      "sans-bold-spaced",
      "bold-italic-caps",
      "star-bold",
      "crown-bold",
      "sparkle-bold",
      "heart-bold",
      "arrow-bold",
      "diamond-bold",
      "music-bold",
      "quote-bold",
      "wing-bold",
      "bold-fire-words",
    ],
  },
  {
    id: "cute",
    label: "Cute",
    styleIds: [
      "bubble",
      "negative-circle",
      "bubble-caps",
      "bubble-spaced",
      "heart-bubble",
      "star-bubble",
      "crown-bubble",
      "sparkle-bubble",
      "diamond-bubble",
      "music-bubble",
      "quote-bubble",
      "wing-bubble",
      "bubble-candy-frame",
      "bubble-party-frame",
      "bubble-rainbow-frame",
      "bubble-bear-frame",
      "bubble-paw-frame",
      "bubble-smiley-frame",
      "butterfly-bubble",
      "moon-bubble",
      "flower-bubble",
      "bubble-frame",
    ],
  },
  {
    id: "aesthetic",
    label: "Aesthetic",
    styleIds: [
      "aesthetic-spaced",
      "vaporwave",
      "spaced-text",
      "small-caps",
      "small-text",
      "monospace",
      "fullwidth",
      "script",
      "bold-script",
      "cursive-sparkle",
      "aesthetic-cursive",
      "aesthetic-hearts",
      "aesthetic-bow",
      "moon-stars",
      "cloud-dream",
      "butterfly-dream",
      "soft-frame",
      "cherry-ribbon",
      "angel-wings",
      "starlight-frame",
      "blossom-frame",
      "retro-wave-frame",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "symbol-corner-brackets",
      "bracket-decorated",
      "symbol-wings",
      "symbol-crown",
      "symbol-stars",
      "symbol-hearts",
      "symbol-ornate",
      "chevron-brackets",
      "lenticular-brackets",
      "tortoise-brackets",
      "border-classic",
      "border-diamond",
      "border-sparkle",
      "border-ribbon",
      "squared",
      "negative-squared",
      "regional-indicator",
      "zalgo",
      "glitch-text",
      "upside-down",
      "mirror-text",
      "double-struck",
    ],
  },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "bold",
      "bold-sans",
      "bold-italic",
      "sans-bold-italic",
      "italic",
      "sans-italic",
      "clean-sans",
      "aesthetic-spaced",
      "small-caps",
      "small-text",
      "monospace",
      "fullwidth",
    ],
  },
] as const;

const TIKTOK_FILTER_GROUPS = [
  { id: "all", label: "All TikTok", styleIds: [] },
  {
    id: "aesthetic",
    label: "Aesthetic",
    styleIds: [
      "aesthetic-spaced",
      "vaporwave",
      "spaced-text",
      "small-text",
      "small-caps",
      "superscript",
      "tiny-text",
      "monospace",
      "fullwidth",
      "greek-aesthetic",
      "zen-brush",
      "aesthetic-cursive",
      "aesthetic-bow",
      "aesthetic-hearts",
      "cloud-dream",
      "butterfly-dream",
      "soft-frame",
      "moon-stars",
      "cherry-ribbon",
      "angel-wings",
      "starlight-frame",
      "blossom-frame",
    ],
  },
  {
    id: "cute",
    label: "Cute",
    styleIds: [
      "bubble",
      "bubble-spaced",
      "wide-spaced-bubble",
      "bubble-caps",
      "bubble-lowercase",
      "parenthesized",
      "halo-circled",
      "sparkle-bubble",
      "heart-bubble",
      "star-bubble",
      "flower-bubble",
      "moon-bubble",
      "butterfly-bubble",
      "quote-bubble",
      "music-bubble",
      "tiny-sparkles",
      "flower-tiny",
      "moon-tiny",
      "butterfly-tiny",
      "heart-superscript",
      "star-superscript",
      "flower-small-caps",
    ],
  },
  {
    id: "bold",
    label: "Bold",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "bold-spaced",
      "sans-bold-spaced",
      "italic-spaced",
      "bold-caps",
      "bold-sans-caps",
      "bold-italic-caps",
      "star-bold",
      "crown-bold",
      "sparkle-bold",
      "heart-bold",
      "brackets-bold",
      "quote-bold",
      "flower-bold-sans",
      "music-bold",
      "diamond-bold",
    ],
  },
  {
    id: "script",
    label: "Script",
    styleIds: [
      "script",
      "bold-script",
      "cursive-sparkle",
      "spaced-script",
      "bold-script-spaced",
      "swash-cursive",
      "signature-cursive",
      "flower-cursive",
      "moon-cursive",
      "starlight-cursive",
      "butterfly-cursive",
      "cursive-ribbon",
      "blossom-cursive",
      "sparkles-cursive",
      "soft-heart-cursive",
      "leaf-cursive",
      "music-cursive",
      "cloud-cursive",
      "quote-cursive",
      "heart-cursive",
      "star-cursive",
      "diamond-cursive",
    ],
  },
  {
    id: "gaming",
    label: "Gaming",
    styleIds: [
      "gaming-thunder",
      "gaming-warrior",
      "gaming-sniper",
      "gaming-crown-frame",
      "gaming-royal-frame",
      "gaming-god-tag",
      "gaming-pharaoh-wings",
      "katana-frame",
      "symbol-blade",
      "bold-fire-frame",
      "bold-power-frame",
      "bold-rocket-frame",
      "bold-shield-frame",
      "bold-target-frame",
      "bold-trophy-frame",
      "bold-king-frame",
      "lightning-bold-sans",
      "monospace-terminal-prompt",
      "monospace-shell-dollar",
      "cyber-glitch",
      "phantom-glitch",
      "static-wave",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "symbol-hearts",
      "symbol-stars",
      "symbol-crown",
      "symbol-corner-brackets",
      "symbol-ornate",
      "flower-decorated",
      "heart-decorated",
      "star-decorated",
      "crown-decorated",
      "bracket-decorated",
      "arrow-decorated",
      "border-sparkle",
      "border-ribbon",
      "border-music",
      "border-diamond",
      "squared",
      "negative-circle",
      "negative-squared",
      "regional-indicator",
      "zalgo",
      "upside-down",
      "double-struck",
    ],
  },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "small-caps",
      "small-text",
      "aesthetic-spaced",
      "monospace",
      "fullwidth",
    ],
  },
] as const;

const WHATSAPP_FILTER_GROUPS = [
  { id: "all", label: "All WhatsApp", styleIds: [] },
  {
    id: "bold",
    label: "Bold",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "bold-spaced",
      "sans-bold-spaced",
      "italic-spaced",
      "bold-caps",
      "bold-sans-caps",
      "bold-italic-caps",
      "star-bold",
      "crown-bold",
      "sparkle-bold",
      "heart-bold",
      "brackets-bold",
      "quote-bold",
      "flower-bold-sans",
      "music-bold",
      "diamond-bold",
    ],
  },
  {
    id: "script",
    label: "Script",
    styleIds: [
      "script",
      "bold-script",
      "cursive-sparkle",
      "spaced-script",
      "bold-script-spaced",
      "swash-cursive",
      "signature-cursive",
      "flower-cursive",
      "moon-cursive",
      "starlight-cursive",
      "butterfly-cursive",
      "cursive-ribbon",
      "blossom-cursive",
      "sparkles-cursive",
      "soft-heart-cursive",
      "leaf-cursive",
      "music-cursive",
      "cloud-cursive",
      "quote-cursive",
      "heart-cursive",
      "star-cursive",
      "diamond-cursive",
    ],
  },
  {
    id: "aesthetic",
    label: "Aesthetic",
    styleIds: [
      "aesthetic-spaced",
      "vaporwave",
      "spaced-text",
      "small-text",
      "small-caps",
      "superscript",
      "tiny-text",
      "monospace",
      "fullwidth",
      "greek-aesthetic",
      "zen-brush",
      "aesthetic-cursive",
      "aesthetic-bow",
      "aesthetic-hearts",
      "cloud-dream",
      "butterfly-dream",
      "soft-frame",
      "moon-stars",
      "cherry-ribbon",
      "angel-wings",
      "starlight-frame",
      "blossom-frame",
    ],
  },
  {
    id: "cute",
    label: "Cute",
    styleIds: [
      "bubble",
      "bubble-spaced",
      "wide-spaced-bubble",
      "bubble-caps",
      "bubble-lowercase",
      "parenthesized",
      "halo-circled",
      "sparkle-bubble",
      "heart-bubble",
      "star-bubble",
      "flower-bubble",
      "moon-bubble",
      "butterfly-bubble",
      "quote-bubble",
      "music-bubble",
      "tiny-sparkles",
      "flower-tiny",
      "moon-tiny",
      "butterfly-tiny",
      "heart-superscript",
      "star-superscript",
      "flower-small-caps",
    ],
  },
  {
    id: "gothic",
    label: "Gothic",
    styleIds: [
      "gothic",
      "bold-fraktur",
      "gothic-spaced",
      "spaced-bold-gothic",
      "wide-spaced-gothic",
      "wide-spaced-bold-gothic",
      "gothic-caps",
      "bold-gothic-caps",
      "gothic-lowercase",
      "bold-gothic-lowercase",
      "small-caps-gothic-mix",
      "small-caps-bold-gothic-mix",
      "superscript-gothic-mix",
      "superscript-bold-gothic-mix",
      "alternating-gothic",
      "alternating-bold-gothic",
      "nordic-runic",
      "spaced-runic",
      "gothic-mixed",
      "blackletter-outline-mix",
      "runic-gothic-mix",
      "gothic-angle-brackets",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "symbol-hearts",
      "symbol-stars",
      "symbol-crown",
      "symbol-corner-brackets",
      "symbol-ornate",
      "flower-decorated",
      "heart-decorated",
      "star-decorated",
      "crown-decorated",
      "bracket-decorated",
      "arrow-decorated",
      "border-sparkle",
      "border-ribbon",
      "border-music",
      "border-diamond",
      "squared",
      "negative-circle",
      "negative-squared",
      "regional-indicator",
      "zalgo",
      "upside-down",
      "double-struck",
    ],
  },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "small-caps",
      "small-text",
      "aesthetic-spaced",
      "monospace",
      "fullwidth",
    ],
  },
] as const;

const FACEBOOK_FILTER_GROUPS = [
  { id: "all", label: "All Facebook", styleIds: [] },
  {
    id: "bold",
    label: "Bold",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "bold-spaced",
      "sans-bold-spaced",
      "italic-spaced",
      "bold-caps",
      "bold-sans-caps",
      "bold-italic-caps",
      "star-bold",
      "crown-bold",
      "sparkle-bold",
      "heart-bold",
      "brackets-bold",
      "quote-bold",
      "flower-bold-sans",
      "music-bold",
      "diamond-bold",
    ],
  },
  {
    id: "script",
    label: "Script",
    styleIds: [
      "script",
      "bold-script",
      "cursive-sparkle",
      "spaced-script",
      "bold-script-spaced",
      "swash-cursive",
      "signature-cursive",
      "flower-cursive",
      "moon-cursive",
      "starlight-cursive",
      "butterfly-cursive",
      "cursive-ribbon",
      "blossom-cursive",
      "sparkles-cursive",
      "soft-heart-cursive",
      "leaf-cursive",
      "music-cursive",
      "cloud-cursive",
      "quote-cursive",
      "heart-cursive",
      "star-cursive",
      "diamond-cursive",
    ],
  },
  {
    id: "gothic",
    label: "Gothic",
    styleIds: [
      "gothic",
      "bold-fraktur",
      "gothic-spaced",
      "spaced-bold-gothic",
      "wide-spaced-gothic",
      "wide-spaced-bold-gothic",
      "gothic-caps",
      "bold-gothic-caps",
      "gothic-lowercase",
      "bold-gothic-lowercase",
      "small-caps-gothic-mix",
      "small-caps-bold-gothic-mix",
      "superscript-gothic-mix",
      "superscript-bold-gothic-mix",
      "alternating-gothic",
      "alternating-bold-gothic",
      "nordic-runic",
      "spaced-runic",
      "gothic-mixed",
      "blackletter-outline-mix",
      "runic-gothic-mix",
      "gothic-angle-brackets",
    ],
  },
  {
    id: "cute",
    label: "Cute",
    styleIds: [
      "bubble",
      "bubble-spaced",
      "wide-spaced-bubble",
      "bubble-caps",
      "bubble-lowercase",
      "parenthesized",
      "halo-circled",
      "sparkle-bubble",
      "heart-bubble",
      "star-bubble",
      "flower-bubble",
      "moon-bubble",
      "butterfly-bubble",
      "quote-bubble",
      "music-bubble",
      "tiny-sparkles",
      "flower-tiny",
      "moon-tiny",
      "butterfly-tiny",
      "heart-superscript",
      "star-superscript",
      "flower-small-caps",
    ],
  },
  {
    id: "aesthetic",
    label: "Aesthetic",
    styleIds: [
      "aesthetic-spaced",
      "vaporwave",
      "spaced-text",
      "small-text",
      "small-caps",
      "superscript",
      "tiny-text",
      "monospace",
      "fullwidth",
      "greek-aesthetic",
      "zen-brush",
      "aesthetic-cursive",
      "aesthetic-bow",
      "aesthetic-hearts",
      "cloud-dream",
      "butterfly-dream",
      "soft-frame",
      "moon-stars",
      "cherry-ribbon",
      "angel-wings",
      "starlight-frame",
      "blossom-frame",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "symbol-hearts",
      "symbol-stars",
      "symbol-crown",
      "symbol-corner-brackets",
      "symbol-ornate",
      "flower-decorated",
      "heart-decorated",
      "star-decorated",
      "crown-decorated",
      "bracket-decorated",
      "arrow-decorated",
      "border-sparkle",
      "border-ribbon",
      "border-music",
      "border-diamond",
      "squared",
      "negative-circle",
      "negative-squared",
      "regional-indicator",
      "zalgo",
      "upside-down",
      "double-struck",
    ],
  },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "small-caps",
      "small-text",
      "aesthetic-spaced",
      "monospace",
      "fullwidth",
    ],
  },
] as const;

const X_FILTER_GROUPS = [
  { id: "all", label: "All X", styleIds: [] },
  {
    id: "bold",
    label: "Bold",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "bold-spaced",
      "sans-bold-spaced",
      "italic-spaced",
      "bold-caps",
      "bold-sans-caps",
      "bold-italic-caps",
      "star-bold",
      "crown-bold",
      "sparkle-bold",
      "heart-bold",
      "brackets-bold",
      "quote-bold",
      "flower-bold-sans",
      "music-bold",
      "diamond-bold",
    ],
  },
  {
    id: "script",
    label: "Script",
    styleIds: [
      "script",
      "bold-script",
      "cursive-sparkle",
      "spaced-script",
      "bold-script-spaced",
      "swash-cursive",
      "signature-cursive",
      "flower-cursive",
      "moon-cursive",
      "starlight-cursive",
      "butterfly-cursive",
      "cursive-ribbon",
      "blossom-cursive",
      "sparkles-cursive",
      "soft-heart-cursive",
      "leaf-cursive",
      "music-cursive",
      "cloud-cursive",
      "quote-cursive",
      "heart-cursive",
      "star-cursive",
      "diamond-cursive",
    ],
  },
  {
    id: "gothic",
    label: "Gothic",
    styleIds: [
      "gothic",
      "bold-fraktur",
      "gothic-spaced",
      "spaced-bold-gothic",
      "wide-spaced-gothic",
      "wide-spaced-bold-gothic",
      "gothic-caps",
      "bold-gothic-caps",
      "gothic-lowercase",
      "bold-gothic-lowercase",
      "small-caps-gothic-mix",
      "small-caps-bold-gothic-mix",
      "superscript-gothic-mix",
      "superscript-bold-gothic-mix",
      "alternating-gothic",
      "alternating-bold-gothic",
      "nordic-runic",
      "spaced-runic",
      "gothic-mixed",
      "blackletter-outline-mix",
      "runic-gothic-mix",
      "gothic-angle-brackets",
    ],
  },
  {
    id: "aesthetic",
    label: "Aesthetic",
    styleIds: [
      "aesthetic-spaced",
      "vaporwave",
      "spaced-text",
      "small-text",
      "small-caps",
      "superscript",
      "tiny-text",
      "monospace",
      "fullwidth",
      "greek-aesthetic",
      "zen-brush",
      "aesthetic-cursive",
      "aesthetic-bow",
      "aesthetic-hearts",
      "cloud-dream",
      "butterfly-dream",
      "soft-frame",
      "moon-stars",
      "cherry-ribbon",
      "angel-wings",
      "starlight-frame",
      "blossom-frame",
    ],
  },
  {
    id: "cute",
    label: "Cute",
    styleIds: [
      "bubble",
      "bubble-spaced",
      "wide-spaced-bubble",
      "bubble-caps",
      "bubble-lowercase",
      "parenthesized",
      "halo-circled",
      "sparkle-bubble",
      "heart-bubble",
      "star-bubble",
      "flower-bubble",
      "moon-bubble",
      "butterfly-bubble",
      "quote-bubble",
      "music-bubble",
      "tiny-sparkles",
      "flower-tiny",
      "moon-tiny",
      "butterfly-tiny",
      "heart-superscript",
      "star-superscript",
      "flower-small-caps",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "symbol-hearts",
      "symbol-stars",
      "symbol-crown",
      "symbol-corner-brackets",
      "symbol-ornate",
      "flower-decorated",
      "heart-decorated",
      "star-decorated",
      "crown-decorated",
      "bracket-decorated",
      "arrow-decorated",
      "border-sparkle",
      "border-ribbon",
      "border-music",
      "border-diamond",
      "squared",
      "negative-circle",
      "negative-squared",
      "regional-indicator",
      "zalgo",
      "upside-down",
      "double-struck",
    ],
  },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "small-caps",
      "small-text",
      "aesthetic-spaced",
      "monospace",
      "fullwidth",
    ],
  },
] as const;

const INSTAGRAM_FILTER_GROUPS = [
  { id: "all", label: "All Instagram", styleIds: [] },
  {
    id: "aesthetic",
    label: "Aesthetic",
    styleIds: [
      "aesthetic-spaced",
      "vaporwave",
      "spaced-text",
      "small-text",
      "small-caps",
      "superscript",
      "tiny-text",
      "monospace",
      "fullwidth",
      "greek-aesthetic",
      "zen-brush",
      "aesthetic-cursive",
      "aesthetic-bow",
      "aesthetic-hearts",
      "cloud-dream",
      "butterfly-dream",
      "soft-frame",
      "moon-stars",
      "cherry-ribbon",
      "angel-wings",
      "starlight-frame",
      "blossom-frame",
      "retro-wave-frame",
      "dotted-space",
      "heart-between",
    ],
  },
  {
    id: "script",
    label: "Script",
    styleIds: [
      "script",
      "bold-script",
      "cursive-sparkle",
      "spaced-script",
      "bold-script-spaced",
      "swash-cursive",
      "signature-cursive",
      "flower-cursive",
      "moon-cursive",
      "starlight-cursive",
      "butterfly-cursive",
      "cursive-ribbon",
      "blossom-cursive",
      "sparkles-cursive",
      "soft-heart-cursive",
      "leaf-cursive",
      "music-cursive",
      "cloud-cursive",
      "quote-cursive",
      "heart-cursive",
      "star-cursive",
      "diamond-cursive",
      "script-heart-join",
      "script-star-join",
      "bold-script-flower-words",
    ],
  },
  {
    id: "bold",
    label: "Bold",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "bold-spaced",
      "sans-bold-spaced",
      "italic-spaced",
      "bold-caps",
      "bold-sans-caps",
      "bold-italic-caps",
      "star-bold",
      "crown-bold",
      "sparkle-bold",
      "heart-bold",
      "brackets-bold",
      "quote-bold",
      "flower-bold-sans",
      "music-bold",
      "diamond-bold",
      "sparkle-italic",
      "heart-italic",
      "moon-italic",
    ],
  },
  {
    id: "cute",
    label: "Cute",
    styleIds: [
      "bubble",
      "bubble-spaced",
      "wide-spaced-bubble",
      "bubble-caps",
      "bubble-lowercase",
      "parenthesized",
      "halo-circled",
      "sparkle-bubble",
      "heart-bubble",
      "star-bubble",
      "flower-bubble",
      "moon-bubble",
      "butterfly-bubble",
      "quote-bubble",
      "music-bubble",
      "tiny-sparkles",
      "flower-tiny",
      "moon-tiny",
      "butterfly-tiny",
      "heart-superscript",
      "star-superscript",
      "flower-small-caps",
      "heart-small-caps",
      "butterfly-small-caps",
      "ig-flower-bio",
    ],
  },
  {
    id: "decorated",
    label: "Decorated",
    styleIds: [
      "symbol-hearts",
      "symbol-stars",
      "symbol-crown",
      "symbol-corner-brackets",
      "symbol-ornate",
      "flower-decorated",
      "heart-decorated",
      "star-decorated",
      "crown-decorated",
      "bracket-decorated",
      "arrow-decorated",
      "border-sparkle",
      "border-ribbon",
      "border-music",
      "border-diamond",
      "squared",
      "negative-circle",
      "negative-squared",
      "regional-indicator",
      "zalgo",
      "upside-down",
      "ig-camera-script",
      "ig-sparkle-bio",
      "ig-heart-bio",
      "ig-butterfly-bio",
      "ig-moon-bio",
      "ig-star-bio",
      "ig-crown-bio",
      "ig-fire-bio",
      "ig-coffee-bio",
      "ig-travel-bio",
      "ig-music-bio",
    ],
  },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "small-caps",
      "small-text",
      "aesthetic-spaced",
      "monospace",
      "fullwidth",
    ],
  },
] as const;

import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildWebApplicationSchema } from "@/lib/seo/schema";
import { getStyleById } from "@/lib/unicode/registry";

interface ToolLandingPageProps {
  slug: LiveStyleToolSlug;
  /** Page content sections, rendered after the alphabet, before Related Tools. */
  children?: ReactNode;
  /** Hide the hero intro paragraph (pages whose content has its own intro). */
  hideHeroIntro?: boolean;
}

/**
 * PRD Section 11.2 — Reusable Dedicated Tool Landing Page Template.
 * Compact accent hero band, live tool workspace above the fold, and
 * Related Tools below (content-writing sections removed per owner request).
 */
export function ToolLandingPage({
  slug,
  children,
  hideHeroIntro = false,
}: ToolLandingPageProps) {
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
                  {slug === "fancy-symbols" ? (
                    <>{SYMBOL_COUNT} Unique Symbols · 24 Image Fonts</>
                  ) : (
                    <>
                      {config.styleIds.length}{" "}
                      <span className="hidden min-[420px]:inline">Copy-Paste </span>
                      Styles · 24 Image Fonts
                    </>
                  )}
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
                          : slug === "small-caps-generator"
                            ? "Small Caps"
                            : slug === "monospace-font-generator"
                              ? "Monospace Font"
                              : slug === "instagram-fonts"
                                ? "Instagram Font"
                                : slug === "discord-fonts"
                                  ? "Discord Font"
                                  : slug === "tiktok-fonts"
                                    ? "TikTok Font"
                                    : slug === "whatsapp-fonts"
                                      ? "WhatsApp Font"
                                      : slug === "facebook-fonts"
                                        ? "Facebook Font"
                                        : slug === "x-fonts"
                                          ? "X Font"
                                          : slug === "upside-down-text"
                                            ? "Upside Down Text"
                                            : slug === "fancy-symbols"
                                              ? "Fancy Symbols"
                                              : slug === "zalgo-text-generator"
                                                ? "Zalgo & Glitch Text"
                                                : slug === "vaporwave-text-generator"
                                                  ? "Vaporwave Text"
                                                  : slug === "mirror-text-generator"
                                                    ? "Mirror & Reverse Text"
                                                    : slug === "decorated-text-generator"
                                                      ? "Decorated Text"
                                    : "Cursive Font"}{" "}
                <span className="fancy-gradient-word">Generator</span>
              </h1>
              {hideHeroIntro ? null : (
                <p className="mx-auto max-w-xl text-[13px] leading-snug text-white/85 sm:text-[15px]">
                  {config.intro}
                </p>
              )}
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
      {slug === "fancy-symbols" ? (
        <SymbolsTool />
      ) : slug === "cursive-font-generator" ||
      slug === "bold-font-generator" ||
      slug === "italic-font-generator" ||
      slug === "gothic-font-generator" ||
      slug === "bubble-text-generator" ||
      slug === "small-text-generator" ||
      slug === "small-caps-generator" ||
      slug === "monospace-font-generator" ||
      slug === "instagram-fonts" ||
      slug === "discord-fonts" ||
      slug === "tiktok-fonts" ||
      slug === "whatsapp-fonts" ||
      slug === "facebook-fonts" ||
      slug === "x-fonts" ||
      slug === "upside-down-text" ||
      slug === "zalgo-text-generator" ||
      slug === "vaporwave-text-generator" ||
      slug === "mirror-text-generator" ||
      slug === "decorated-text-generator" ? (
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
                      : slug === "small-caps-generator"
                        ? SMALL_CAPS_FILTER_GROUPS
                        : slug === "monospace-font-generator"
                          ? MONOSPACE_FILTER_GROUPS
                          : slug === "instagram-fonts"
                            ? INSTAGRAM_FILTER_GROUPS
                            : slug === "discord-fonts"
                              ? DISCORD_FILTER_GROUPS
                              : slug === "tiktok-fonts"
                                ? TIKTOK_FILTER_GROUPS
                                : slug === "whatsapp-fonts"
                                  ? WHATSAPP_FILTER_GROUPS
                                  : slug === "facebook-fonts"
                                    ? FACEBOOK_FILTER_GROUPS
                                    : slug === "x-fonts"
                                      ? X_FILTER_GROUPS
                                      : slug === "upside-down-text"
                                        ? UPSIDE_DOWN_FILTER_GROUPS
                                        : slug === "zalgo-text-generator"
                                          ? ZALGO_FILTER_GROUPS
                                          : slug === "vaporwave-text-generator"
                                            ? VAPORWAVE_FILTER_GROUPS
                                            : slug === "mirror-text-generator"
                                              ? MIRROR_FILTER_GROUPS
                                              : slug === "decorated-text-generator"
                                                ? DECORATED_FILTER_GROUPS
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
                      : slug === "small-caps-generator"
                        ? "small-caps"
                        : slug === "monospace-font-generator"
                          ? "monospace"
                          : slug === "instagram-fonts"
                            ? "instagram"
                            : slug === "discord-fonts"
                              ? "discord"
                              : slug === "tiktok-fonts"
                                ? "tiktok"
                                : slug === "whatsapp-fonts"
                                  ? "whatsapp"
                                  : slug === "facebook-fonts"
                                    ? "facebook"
                                    : slug === "x-fonts"
                                      ? "x"
                                      : slug === "upside-down-text"
                                        ? "upsidedown"
                                        : slug === "zalgo-text-generator"
                                          ? "zalgo"
                                          : slug === "vaporwave-text-generator"
                                            ? "vaporwave"
                                            : slug === "mirror-text-generator"
                                              ? "mirror"
                                              : slug === "decorated-text-generator"
                                                ? "decorated"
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
        />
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
      ) : slug === "small-caps-generator" ? (
        <CursiveAlphabet variant="small-caps" />
      ) : slug === "monospace-font-generator" ? (
        <CursiveAlphabet variant="monospace" />
      ) : slug === "instagram-fonts" ? (
        <CursiveAlphabet variant="instagram" />
      ) : slug === "discord-fonts" ? (
        <CursiveAlphabet variant="discord" />
      ) : slug === "tiktok-fonts" ? (
        <CursiveAlphabet variant="tiktok" />
      ) : slug === "whatsapp-fonts" ? (
        <CursiveAlphabet variant="whatsapp" />
      ) : slug === "facebook-fonts" ? (
        <CursiveAlphabet variant="facebook" />
      ) : slug === "x-fonts" ? (
        <CursiveAlphabet variant="x" />
      ) : slug === "upside-down-text" ? (
        <CursiveAlphabet variant="upsidedown" />
      ) : slug === "zalgo-text-generator" ? (
        <CursiveAlphabet variant="zalgo" />
      ) : slug === "vaporwave-text-generator" ? (
        <CursiveAlphabet variant="vaporwave" />
      ) : slug === "mirror-text-generator" ? (
        <CursiveAlphabet variant="mirror" />
      ) : slug === "decorated-text-generator" ? (
        <CursiveAlphabet variant="decorated" />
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

      {/* Platform Preview & Honest Compatibility Checker on Platform Tool Pages (PRD Section 5.1 & 5.2) */}
      {PLATFORM_PREVIEW_BY_SLUG[slug] ? (
        <div className="mx-auto max-w-[1280px] space-y-6 px-3 pb-10 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PlatformPreview
              defaultPlatform={PLATFORM_PREVIEW_BY_SLUG[slug]!.mode}
              initialText={config.examplePhrases[0] ?? `${BRAND_NAME} Studio`}
            />
            <CompatibilityChecker
              defaultTarget={PLATFORM_PREVIEW_BY_SLUG[slug]!.compatTarget}
              initialText={realExamples[0]?.output ?? "𝐋𝐢𝐧𝐠𝐨𝐉𝐚𝐦"}
            />
          </div>
        </div>
      ) : null}

      {children}

      {/* Related Live Tools — last, directly before the footer */}
      <RelatedTools urls={config.relatedToolUrls} excludeUrl={config.url} />
    </div>
  );
}
