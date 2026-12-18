import { platformLimit } from "@/lib/platform-limits";
import { getStyleById } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

/**
 * TikTok bio builder logic.
 *
 * Honest dual counting: competitors disagree on how TikTok counts fancy
 * Unicode toward the 80-character bio / 30-character name limits, and we
 * could not verify the counting method without a TikTok login (deep audit
 * 15 Dec 2026). So every counter shows BOTH numbers, labelled: visible
 * characters (code points) and UTF-16 units (astral fancy letters count
 * 2). If the UTF-16 count fits, the text fits under either method.
 */

export const TIKTOK_BIO_LIMIT = platformLimit("tiktokBio");
export const TIKTOK_NAME_LIMIT = platformLimit("tiktokNickname");
export const TIKTOK_USERNAME_MIN = 2;
export const TIKTOK_USERNAME_MAX = 24;
export const TIKTOK_COMMENT_LIMIT = platformLimit("tiktokComment");
export const TIKTOK_CAPTION_LIMIT = platformLimit("tiktokCaption");

export interface TikTokBioLine {
  id: string;
  text: string;
  styleId: string;
}

export interface TikTokBioTemplate {
  id: string;
  label: string;
  lines: readonly { text: string; styleId: string }[];
}

/** Templates are kept short enough to fit 80 even in UTF-16 units. */
export const TIKTOK_BIO_TEMPLATES: readonly TikTokBioTemplate[] = [
  {
    id: "aesthetic",
    label: "Aesthetic",
    lines: [
      { text: "soft heart, loud dreams", styleId: "script" },
      { text: "est. 2026", styleId: "small-text" },
    ],
  },
  {
    id: "cute",
    label: "Cute",
    lines: [
      { text: "hello cuties", styleId: "bubble" },
      { text: "new videos friday", styleId: "small-text" },
    ],
  },
  {
    id: "attitude",
    label: "Attitude",
    lines: [
      { text: "born to stand out", styleId: "bold-sans" },
      { text: "no copy, only original", styleId: "small-caps" },
    ],
  },
  {
    id: "minimal",
    label: "Minimal",
    lines: [
      { text: "less, but better", styleId: "clean-sans" },
      { text: "design · photo", styleId: "small-text" },
    ],
  },
  {
    id: "creator",
    label: "Creator",
    lines: [
      { text: "daily videos", styleId: "bold-script" },
      { text: "dm for collabs", styleId: "small-text" },
    ],
  },
  {
    id: "gamer",
    label: "Gamer",
    lines: [
      { text: "GG WP", styleId: "bold-sans" },
      { text: "live nightly 9pm", styleId: "monospace" },
    ],
  },
  {
    id: "dancer",
    label: "Dancer",
    lines: [
      { text: "dance with me", styleId: "script" },
      { text: "new trend weekly", styleId: "small-text" },
    ],
  },
  {
    id: "fitness",
    label: "Fitness",
    lines: [
      { text: "train hard", styleId: "bold" },
      { text: "coach · tips daily", styleId: "small-text" },
    ],
  },
  {
    id: "travel",
    label: "Travel",
    lines: [
      { text: "wander often", styleId: "script" },
      { text: "next stop: everywhere", styleId: "small-text" },
    ],
  },
  {
    id: "foodie",
    label: "Foodie",
    lines: [
      { text: "food is love", styleId: "bold-script" },
      { text: "recipes sunday", styleId: "small-text" },
    ],
  },
  {
    id: "student",
    label: "Student",
    lines: [
      { text: "study · coffee", styleId: "small-caps" },
      { text: "class of 2026", styleId: "sans-italic" },
    ],
  },
  {
    id: "business",
    label: "Business",
    lines: [
      { text: "Bloom Studio", styleId: "bold-script" },
      { text: "order via dm", styleId: "small-text" },
    ],
  },
] as const;

export const TIKTOK_BIO_SEPARATORS: readonly string[] = [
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
export const TIKTOK_BIO_LINE_STYLE_IDS: readonly string[] = [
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
  "cursive-sparkle",
  "heart-bubble",
  "star-bubble",
  "flower-cursive",
  "moon-cursive",
  "crown-bold",
  "sparkle-bold",
  "squared",
  "zalgo",
] as const;

export function styleTikTokBioLine(line: TikTokBioLine): string {
  const style = getStyleById(line.styleId);
  return style ? style.transform(line.text) : line.text;
}

export function buildTikTokBioText(
  lines: readonly TikTokBioLine[],
): string {
  return lines
    .map((line) => styleTikTokBioLine(line))
    .filter((text) => text.trim().length > 0)
    .join("\n");
}

export function tikTokBioLineWarning(styleId: string): string | null {
  const style = getStyleById(styleId);
  if (!style) return null;
  const compat = getStyleCompatibility(style);
  return compat.level === "risky"
    ? "⚠️ May show □ boxes on some phones"
    : null;
}

/** Dual count: visible characters (code points) + UTF-16 units. */
export interface DualCount {
  visible: number;
  utf16: number;
}

export function dualCount(text: string): DualCount {
  return { visible: [...text].length, utf16: text.length };
}

export type LimitStatus = "fits" | "uncertain" | "over";

/**
 * "fits" = fits under either counting method (UTF-16 within limit).
 * "uncertain" = visible count fits but UTF-16 does not — TikTok's exact
 * counting method is unverified, so this may or may not be accepted.
 * "over" = over the limit under either method.
 */
export function limitStatus(text: string, limit: number): LimitStatus {
  const { visible, utf16 } = dualCount(text);
  if (utf16 <= limit) return "fits";
  if (visible <= limit) return "uncertain";
  return "over";
}

/**
 * Username sanitizer: TikTok @usernames are 2–24 characters of letters,
 * numbers, underscores and periods, and cannot end with a period.
 * Styled/emoji input is stripped to the closest valid handle.
 */
export function sanitizeTikTokUsername(input: string): string {
  let cleaned = input
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/[^a-z0-9_.]/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^\.+/, "")
    .replace(/\.+$/, "");
  if (cleaned.length > TIKTOK_USERNAME_MAX) {
    cleaned = cleaned
      .slice(0, TIKTOK_USERNAME_MAX)
      .replace(/\.+$/, "");
  }
  return cleaned;
}

export function tikTokUsernameProblem(username: string): string | null {
  if (!username) return null;
  if (/[^\x00-\x7F]/.test(username)) {
    return "Styled letters don't work in @usernames — letters, numbers, . and _ only. Use fancy text in your Name and Bio instead.";
  }
  if (!/^[a-zA-Z0-9_.]+$/.test(username)) {
    return "Only letters, numbers, periods and underscores are allowed in @usernames.";
  }
  if (username.length < TIKTOK_USERNAME_MIN) {
    return `Usernames are at least ${TIKTOK_USERNAME_MIN} characters.`;
  }
  if (username.length > TIKTOK_USERNAME_MAX) {
    return `Usernames are max ${TIKTOK_USERNAME_MAX} characters.`;
  }
  if (username.endsWith(".")) {
    return "Usernames cannot end with a period.";
  }
  return null;
}

export interface CaptionTemplate {
  id: string;
  label: string;
  /** {text} is replaced with the shared page input. */
  template: string;
}

export const TIKTOK_CAPTION_TEMPLATES: readonly CaptionTemplate[] = [
  {
    id: "pov",
    label: "POV Hook",
    template: "POV: {text} 👀✨ #fyp #foryou #viral",
  },
  {
    id: "wait-for-it",
    label: "Wait For It",
    template: "{text}… wait for the end 😳🔥 #fyp #viralvideo",
  },
  {
    id: "day-in-life",
    label: "Day In My Life",
    template: "a day in my life: {text} 🌿☕ #dayinmylife #vlog",
  },
  {
    id: "tutorial",
    label: "Tutorial",
    template: "how to {text} in 60 seconds 📌 save this! #tutorial #learnontiktok",
  },
  {
    id: "duet",
    label: "Duet / Stitch",
    template: "{text} — duet this if you agree 🤝 #duet #stitch",
  },
  {
    id: "trend",
    label: "Trend",
    template: "had to try this trend: {text} 💃 #trend #fypシ",
  },
  {
    id: "question",
    label: "Question",
    template: "{text}? tell me in the comments 👇💬 #question",
  },
  {
    id: "part-two",
    label: "Part Two",
    template: "{text} (part 2) — follow for part 3 👀 #part2 #series",
  },
  {
    id: "gaming",
    label: "Gaming Clip",
    template: "{text} 🎮🏆 clip it! #gaming #gamer #fyp",
  },
  {
    id: "aesthetic",
    label: "Aesthetic",
    template: "✦ {text} ✦ soft days, loud dreams ☁️ #aesthetic #soft",
  },
] as const;

export function applyCaptionTemplate(
  template: CaptionTemplate,
  text: string,
): string {
  const hook = text.trim() || "new video live";
  return template.template.replace("{text}", hook);
}
