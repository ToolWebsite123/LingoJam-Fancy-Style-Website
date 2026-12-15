import type { TextStyle } from "@/types/style";

/**
 * Honest per-style compatibility levels shown as badges on style cards.
 *
 * Mapping rationale (documented, deliberately conservative):
 * - "safe"    — widely-supported alphabets only: mathematical bold/italic,
 *               clean sans, small caps and monospace. These render on
 *               virtually every modern phone, browser and game.
 * - "usually" — script/gothic/aesthetic/decorative/symbol styles. They work
 *               in most apps, but older devices or strict game fonts may
 *               miss a few glyphs.
 * - "usually" also covers plain circled (bubble) letters — the widest-
 *               supported enclosed alphabet; they are the bubble page's
 *               "Safe only" set, though strict game name fields may
 *               still reject them.
 * - "risky"   — squared/negative/emoji-presentation enclosed letters,
 *               glitch/zalgo and any style
 *               built on combining marks (underline/strike/boxed etc.).
 *               These are the styles users most often report as empty
 *               boxes (□) or rejected names on other devices/games.
 */
export type CompatibilityLevel = "safe" | "usually" | "risky";

export interface StyleCompatibility {
  level: CompatibilityLevel;
  label: string;
  description: string;
}

const SAFE_STYLE_IDS: ReadonlySet<string> = new Set([
  "bold",
  "bold-sans",
  "italic",
  "bold-italic",
  "sans-italic",
  "sans-bold-italic",
  "clean-sans",
  "small-caps",
  // Small Caps page safe set: plain small-capital alphabets (x plain, q ǫ).
  "small-text",
  "small-caps-spaced-all",
  "aesthetic-spaced",
  "small-caps-sentence",
  "small-caps-title",
  "monospace",
  // Monospace page safe set: plain mathematical monospace alphabets
  // (complete A-Z/a-z/0-9, no holes) + plain fullwidth (BMP since decades).
  "monospace-caps",
  "monospace-lowercase",
  "monospace-spaced",
  "monospace-sentence",
  "monospace-title",
  "fullwidth",
  // Upside Down page safe set: safe flip glyphs + plain backwards text.
  "flip-safe",
  "flip-in-place-safe",
  "flip-each-word-safe",
  "flip-caps-safe",
  "flip-lower-safe",
  "flip-spaced-safe",
  "reversed-text",
  "backwards-each-word",
  "backwards-word-order",
  "backwards-caps",
  "backwards-lower",
  "backwards-spaced",
  // Vaporwave page safe set: plain fullwidth alphabets + plain spaced.
  "fullwidth-caps",
  "fullwidth-lowercase",
  "fullwidth-sentence",
  "fullwidth-title",
  "fullwidth-first-word",
  "fullwidth-last-word",
  "fullwidth-initial",
  "vapor-spaced-1",
  "vapor-spaced-caps",
  "vapor-spaced-lower",
  // Mirror & Reverse page safe set: plain reversed word/line/sentence text.
  "backwards-words-comma",
  "backwards-words-numbered",
  "backwards-words-title",
  "backwards-lines-numbered",
  "backwards-sentence-order",
  "backwards-sentence-words",
  // Decorated page safe set: plain text in widely supported frames.
  "bracket-decorated",
  "star-decorated",
  "heart-decorated",
  "arrow-decorated",
  "decor-frame-corner",
  "decor-frame-angle",
  "decor-frame-soft",
  "decor-frame-dash",
  "decor-frame-dots",
  "decor-frame-pipe",
  "decor-aes-music",
  "decor-frame-quote",
]);

/** Plain circled styles: bubble page "Safe only" set (not risky). */
const CIRCLED_STYLE_IDS: ReadonlySet<string> = new Set([
  "bubble",
  "bubble-spaced",
  "wide-spaced-bubble",
  "bubble-caps",
  "bubble-lowercase",
  "bubble-alternating-case",
]);

const RISKY_STYLE_IDS: ReadonlySet<string> = new Set([
  "underline",
  "strikethrough",
  "bold-underline",
  "bold-strike",
  "underlined-script",
  "gothic-underline",
  "boxed-combining",
  "double-underline",
  "slash-through",
  "overline",
  "top-bottom-line",
  "wavy-strike",
  "bold-sans-underline",
  "bold-gothic-underline",
  "small-text-underline",
  "dotted-letters",
  "zigzag-underline",
  "regional-indicator",
  "keycap-brackets",
  // Gaming wrappers with exotic symbols many game fonts lack
  "gaming-royal-frame",
  "gaming-warrior",
  "gaming-sniper",
  "gaming-crown-frame",
  "gaming-pharaoh-wings",
  "heartbeat-frame",
  "wing-cursive",
  "bold-double-underline",
  "bold-overline",
  "bold-wavy",
  "bold-dotted",
  "bold-serif-strike",
  "bold-italic-underline",
  "wing-bold",
  "wing-bold-sans",
  "royal-bold-italic",
  "wing-italic",
  "royal-italic",
  "royal-script",
  "royal-gothic",
  "gothic-wings",
  "skull-gothic",
  "sword-bold-gothic",
  "cursed-gothic",
  // Subscript is a partial Unicode alphabet — missing letters stay
  // full-size, so these are never "safe" (filled mix included).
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
  "subscript-plain-digits",
  "subscript-dotted-space",
  "subscript-alternating",
  "royal-superscript",
  // Expansion: subscript-based mixes (partial alphabet) + exotic frames.
  "small-bold-sentence-mix",
  "small-bold-initial-mix",
  "small-initial-mix",
  "small-sentence-mix",
  "small-bold-word-alternating",
  "small-bold-caps-alternating",
  "gothic-skull-frame",
  "gothic-pentagram-frame",
  "gothic-coffin-frame",
  // Small Caps royal wing wrappers (꧁꧂) missing from many game fonts.
  "royal-small-caps",
  "royal-keep-capitals",
  // Instagram audit: upside-down/exotic lookalikes often tofu on phones.
  "upside-down",
  // Vaporwave exotic frames some game fonts lack.
  "vapor-frame-crown",
  "vapor-frame-cross",
]);

const COMPATIBILITY_META: Record<
  CompatibilityLevel,
  Omit<StyleCompatibility, "level">
> = {
  safe: {
    label: "Safe everywhere",
    description:
      "Widely supported Unicode letters — renders on virtually every phone, app and game.",
  },
  usually: {
    label: "Usually works",
    description:
      "Works in most apps; older devices or strict game fonts may miss a few letters.",
  },
  risky: {
    label: "May show □ boxes",
    description:
      "Some devices/games lack these glyphs and show empty boxes or reject the name. Test before saving.",
  },
};

export function getStyleCompatibility(style: TextStyle): StyleCompatibility {
  let level: CompatibilityLevel;
  if (SAFE_STYLE_IDS.has(style.id)) {
    level = "safe";
  } else if (CIRCLED_STYLE_IDS.has(style.id)) {
    level = "usually";
  } else if (
    RISKY_STYLE_IDS.has(style.id) ||
    style.usesCombiningMarks ||
    style.category === "bubble-circle" ||
    style.category === "glitch-zalgo"
  ) {
    level = "risky";
  } else {
    level = "usually";
  }
  return { level, ...COMPATIBILITY_META[level] };
}

export function isSafeStyle(style: TextStyle): boolean {
  return getStyleCompatibility(style).level === "safe";
}
