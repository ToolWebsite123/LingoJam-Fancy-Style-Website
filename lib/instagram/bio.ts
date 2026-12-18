import { platformLimit } from "@/lib/platform-limits";
import { getStyleById } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

/**
 * Instagram bio builder logic.
 *
 * Honest counting: Instagram's 150-character bio limit is checked against
 * the STYLED text's UTF-16 length, because mathematical Unicode letters
 * are astral-plane characters (2 UTF-16 units each) and competitors that
 * count plain text under-report the real length.
 */

export const BIO_LIMIT = platformLimit("instagramBio");
/** Reported (not published by Instagram; older guides say 64). */
export const NAME_LIMIT = platformLimit("instagramName");
export const USERNAME_LIMIT = platformLimit("instagramUsername");

/** Invisible separator that keeps caption/bio line breaks from collapsing. */
export const LINE_BREAK_SEPARATOR = "ㅤ"; // Hangul Filler U+3164

export interface BioLine {
  id: string;
  text: string;
  styleId: string;
}

export interface BioTemplate {
  id: string;
  label: string;
  lines: readonly { text: string; styleId: string }[];
}

export const BIO_TEMPLATES: readonly BioTemplate[] = [
  {
    id: "aesthetic",
    label: "Aesthetic",
    lines: [
      { text: "soft heart, loud dreams", styleId: "script" },
      { text: "est. 2026 · somewhere pretty", styleId: "small-text" },
      { text: "dm for collabs", styleId: "aesthetic-spaced" },
    ],
  },
  {
    id: "cute",
    label: "Cute",
    lines: [
      { text: "hello cuties", styleId: "ig-flower-bio" },
      { text: "sweet like honey", styleId: "bubble" },
      { text: "new posts every friday", styleId: "small-text" },
    ],
  },
  {
    id: "attitude",
    label: "Attitude",
    lines: [
      { text: "born to stand out", styleId: "bold-sans" },
      { text: "no copy, only original", styleId: "small-caps" },
      { text: "haters are my motivators", styleId: "ig-fire-bio" },
    ],
  },
  {
    id: "minimal",
    label: "Minimal",
    lines: [
      { text: "less, but better", styleId: "clean-sans" },
      { text: "design · photo · travel", styleId: "small-text" },
    ],
  },
  {
    id: "creator",
    label: "Creator",
    lines: [
      { text: "Digital Creator", styleId: "bold-script" },
      { text: "daily reels & tutorials", styleId: "sans-italic" },
      { text: "business: hello@mail.com", styleId: "small-text" },
    ],
  },
  {
    id: "gamer",
    label: "Gamer",
    lines: [
      { text: "GG WP", styleId: "bold-sans" },
      { text: "live every night 9pm", styleId: "monospace" },
      { text: "clan: Shadow Fox", styleId: "small-caps" },
    ],
  },
  {
    id: "fitness",
    label: "Fitness",
    lines: [
      { text: "train hard, stay humble", styleId: "bold" },
      { text: "coach · nutrition tips", styleId: "small-text" },
      { text: "dm START for coaching", styleId: "bold-sans" },
    ],
  },
  {
    id: "travel",
    label: "Travel",
    lines: [
      { text: "wander often, wonder always", styleId: "ig-travel-bio" },
      { text: "23 countries · counting", styleId: "small-text" },
      { text: "next stop: everywhere", styleId: "script" },
    ],
  },
  {
    id: "foodie",
    label: "Foodie",
    lines: [
      { text: "food is my love language", styleId: "ig-coffee-bio" },
      { text: "recipes every sunday", styleId: "script" },
      { text: "restaurant reviews", styleId: "small-text" },
    ],
  },
  {
    id: "student",
    label: "Student",
    lines: [
      { text: "study · coffee · repeat", styleId: "ig-coffee-bio" },
      { text: "class of 2026", styleId: "small-caps" },
      { text: "notes in highlights", styleId: "sans-italic" },
    ],
  },
  {
    id: "photographer",
    label: "Photographer",
    lines: [
      { text: "chasing light", styleId: "ig-camera-script" },
      { text: "portraits · weddings · brands", styleId: "small-text" },
      { text: "bookings open", styleId: "bold-sans" },
    ],
  },
  {
    id: "business",
    label: "Business",
    lines: [
      { text: "Bloom Studio", styleId: "bold-script" },
      { text: "handmade gifts · worldwide shipping", styleId: "small-text" },
      { text: "order via dm", styleId: "bold-sans" },
    ],
  },
] as const;

export const BIO_SEPARATORS: readonly string[] = [
  "✦",
  "♡",
  "·",
  "—",
  "✿",
  "⋆",
  "❀",
  "☁",
  "✧",
  "♛",
  "•",
  "〰",
] as const;

/** Style choices offered per bio line (curated, bio-friendly). */
export const BIO_LINE_STYLE_IDS: readonly string[] = [
  "script",
  "bold-script",
  "bold-sans",
  "bold",
  "sans-italic",
  "italic",
  "clean-sans",
  "small-text",
  "small-caps",
  "aesthetic-spaced",
  "monospace",
  "bubble",
  "ig-camera-script",
  "ig-sparkle-bio",
  "ig-heart-bio",
  "ig-flower-bio",
  "ig-star-bio",
  "ig-crown-bio",
  "ig-fire-bio",
  "ig-coffee-bio",
  "ig-travel-bio",
  "squared",
  "zalgo",
] as const;

export function styleBioLine(line: BioLine): string {
  const style = getStyleById(line.styleId);
  return style ? style.transform(line.text) : line.text;
}

export function buildBioText(lines: readonly BioLine[]): string {
  return lines
    .map((line) => styleBioLine(line))
    .filter((text) => text.trim().length > 0)
    .join("\n");
}

/** True styled length in UTF-16 units — what Instagram's limit sees. */
export function bioUtf16Length(lines: readonly BioLine[]): number {
  return buildBioText(lines).length;
}

export function bioLineWarning(styleId: string): string | null {
  const style = getStyleById(styleId);
  if (!style) return null;
  const compat = getStyleCompatibility(style);
  return compat.level === "risky"
    ? "⚠️ May show □ boxes on some phones"
    : null;
}

/**
 * Line-break fixer: put the invisible separator on its own line between
 * paragraphs so Instagram does not collapse the blank line.
 */
export function fixLineBreaks(text: string): string {
  return text
    .split("\n")
    .map((line) => (line.trim().length === 0 ? LINE_BREAK_SEPARATOR : line))
    .join("\n");
}

/** Instagram @usernames: plain lowercase letters, numbers, periods, _. */
export function usernameProblem(username: string): string | null {
  if (!username) return null;
  if (/[^\x00-\x7F]/.test(username)) {
    return "Styled letters don't work in @usernames — plain letters, numbers, . and _ only. Use fancy text in your Name and Bio instead.";
  }
  if (!/^[a-z0-9._]+$/.test(username)) {
    return "Only lowercase letters, numbers, periods and underscores are allowed in @usernames.";
  }
  if (username.length > USERNAME_LIMIT) {
    return `Usernames are max ${USERNAME_LIMIT} characters.`;
  }
  return null;
}
