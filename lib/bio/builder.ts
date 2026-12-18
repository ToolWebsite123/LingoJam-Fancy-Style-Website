import { platformLimit } from "@/lib/platform-limits";
import { BIO_LINE_STYLE_IDS, BIO_TEMPLATES } from "@/lib/instagram/bio";
import { FF_BIO_LIMIT } from "@/lib/freefire/freefire";
import { getStyleById, getStylesByCategory } from "@/lib/unicode/registry";
import { countUnicodeCharacters } from "@/lib/unicode/limits";

/**
 * Multi-platform Bio Builder logic.
 *
 * Lines are composed top-to-bottom; each text line is transformed with a
 * registry style (or left plain), divider lines are inserted verbatim.
 * Counting is honest per platform: Instagram's limit is checked against
 * the styled text's UTF-16 length (mathematical letters count double),
 * other platforms against visible grapheme clusters — both numbers are
 * always available so nothing is hidden.
 */

export type BioPlatformId =
  | "instagram"
  | "tiktok"
  | "free-fire"
  | "discord"
  | "x"
  | "facebook"
  | "whatsapp";

export interface BioPlatform {
  id: BioPlatformId;
  label: string;
  /** Character limit for the bio field */
  limit: number;
  limitLabel: string;
  /** Which count the limit is checked against */
  countMode: "utf16" | "grapheme";
  note: string;
}

export const BIO_PLATFORMS: readonly BioPlatform[] = [
  {
    id: "instagram",
    label: "Instagram",
    limit: platformLimit("instagramBio"),
    limitLabel: "Instagram bio limit",
    countMode: "utf16",
    note: "Instagram may count fancy mathematical letters double toward its limit, so the counter uses the styled length to stay safe.",
  },
  {
    id: "tiktok",
    label: "TikTok",
    limit: platformLimit("tiktokBio"),
    limitLabel: "TikTok bio limit",
    countMode: "grapheme",
    note: "TikTok bios are short — keep it to two or three punchy lines.",
  },
  {
    id: "free-fire",
    label: "Free Fire",
    limit: FF_BIO_LIMIT,
    limitLabel: "Free Fire bio budget",
    countMode: "grapheme",
    note: "Free Fire's exact bio counting is not verified in-game, so both visible and UTF-16 counts are shown.",
  },
  {
    id: "discord",
    label: "Discord",
    limit: platformLimit("discordBio"),
    limitLabel: "Discord About Me limit",
    countMode: "grapheme",
    note: "Discord About Me allows 300 characters; line breaks are kept.",
  },
  {
    id: "x",
    label: "X",
    limit: platformLimit("xBio"),
    limitLabel: "X bio limit",
    countMode: "grapheme",
    note: `X bios cap at ${platformLimit("xBio")} characters.`,
  },
  {
    id: "facebook",
    label: "Facebook",
    limit: platformLimit("facebookBio"),
    limitLabel: "Facebook intro limit",
    countMode: "grapheme",
    note: `Facebook profile intro is limited to ${platformLimit("facebookBio")} characters.`,
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    limit: platformLimit("whatsappAbout"),
    limitLabel: "WhatsApp About limit",
    countMode: "grapheme",
    note: "WhatsApp About is an emoji plus up to 50 characters of text (official); older builds may still show 139.",
  },
] as const;

export function getBioPlatform(id: BioPlatformId): BioPlatform {
  return BIO_PLATFORMS.find((p) => p.id === id) ?? BIO_PLATFORMS[0]!;
}

export interface BioBuilderLine {
  id: string;
  kind: "text" | "divider";
  text: string;
  /** Registry style id, or "plain" */
  styleId: string;
}

export const PLAIN_STYLE_ID = "plain";

/**
 * Per-line style choices: the registry's Popular styles first, then the
 * curated bio-friendly styles, de-duplicated. "Plain" is always offered
 * so searchable keywords can stay unstyled.
 */
export const BIO_BUILDER_STYLE_IDS: readonly string[] = (() => {
  const ids: string[] = [PLAIN_STYLE_ID];
  for (const style of getStylesByCategory("popular")) {
    if (!ids.includes(style.id)) ids.push(style.id);
  }
  for (const id of BIO_LINE_STYLE_IDS) {
    if (!ids.includes(id) && getStyleById(id)) ids.push(id);
  }
  return ids;
})();

export function styleBuilderLine(line: BioBuilderLine): string {
  if (line.kind === "divider") return line.text;
  if (line.styleId === PLAIN_STYLE_ID) return line.text;
  const style = getStyleById(line.styleId);
  return style ? style.transform(line.text) : line.text;
}

/**
 * Compose the whole bio. Empty text lines are dropped; divider lines are
 * kept only between two kept lines (no dangling divider at the top or
 * bottom, no doubled dividers).
 */
export function composeBio(lines: readonly BioBuilderLine[]): string {
  const entries = lines
    .map((line) => ({ kind: line.kind, text: styleBuilderLine(line) }))
    .filter((entry) => entry.kind === "divider" || entry.text.trim().length > 0)
    .filter(
      (entry, index, all) =>
        entry.kind !== "divider" || all[index - 1]?.kind !== "divider",
    );
  while (entries[0]?.kind === "divider") entries.shift();
  while (entries[entries.length - 1]?.kind === "divider") entries.pop();
  return entries.map((entry) => entry.text).join("\n");
}

export interface BioCount {
  graphemes: number;
  utf16: number;
  /** The count checked against the platform limit */
  primary: number;
  limit: number;
  overLimit: boolean;
  remaining: number;
}

export function countBio(
  lines: readonly BioBuilderLine[],
  platformId: BioPlatformId,
): BioCount {
  const platform = getBioPlatform(platformId);
  const text = composeBio(lines);
  const graphemes = countUnicodeCharacters(text);
  const utf16 = text.length;
  const primary = platform.countMode === "utf16" ? utf16 : graphemes;
  return {
    graphemes,
    utf16,
    primary,
    limit: platform.limit,
    overLimit: primary > platform.limit,
    remaining: platform.limit - primary,
  };
}

/** Pure reorder helper (also used by the up/down buttons). */
export function moveLine(
  lines: readonly BioBuilderLine[],
  index: number,
  direction: -1 | 1,
): BioBuilderLine[] {
  const target = index + direction;
  if (index < 0 || index >= lines.length || target < 0 || target >= lines.length) {
    return [...lines];
  }
  const next = [...lines];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved!);
  return next;
}

export const BIO_DIVIDERS: readonly string[] = [
  "─ ✦ ─",
  "• ── ✦ ── •",
  "♡ ───── ♡",
  "✿ • • • ✿",
  "═══ ♛ ═══",
  "⋆｡˚ ☁︎ ˚｡⋆",
  "─ 〰 ─",
  "✦ ✦ ✦",
  "· · ·",
  "❀ ❀ ❀",
] as const;

export const BIO_EMOJIS: readonly string[] = [
  "✨", "♡", "🌙", "⭐", "🔥", "👑", "🦋", "🌸",
  "💫", "⚡", "🎮", "🏆", "💎", "🌹", "🕊️", "☪️",
  "📍", "💌", "🎧", "📸", "✈️", "☕", "🌿", "🤲",
] as const;

export const BIO_SYMBOLS: readonly string[] = [
  "✦", "♡", "·", "—", "✿", "⋆", "❀", "☁",
  "✧", "♛", "•", "〰", "★", "☾", "◆", "⚘",
] as const;

export interface BioPreset {
  id: string;
  label: string;
  platform: BioPlatformId;
  lines: readonly { text: string; styleId: string; kind?: "text" | "divider" }[];
}

/** Instagram templates reused from the Instagram page + platform presets. */
export const BIO_PRESETS: readonly BioPreset[] = [
  ...BIO_TEMPLATES.map((t) => ({
    id: `ig-${t.id}`,
    label: t.label,
    platform: "instagram" as const,
    lines: t.lines,
  })),
  {
    id: "ff-attitude",
    label: "Free Fire Attitude",
    platform: "free-fire",
    lines: [
      { text: "HEADSHOT KING", styleId: "bold-sans" },
      { text: "─ ✦ ─", styleId: PLAIN_STYLE_ID, kind: "divider" },
      { text: "no mercy, only booyah", styleId: "small-caps" },
    ],
  },
  {
    id: "ff-guild",
    label: "Free Fire Guild",
    platform: "free-fire",
    lines: [
      { text: "Shadow Fox Guild", styleId: "bold-script" },
      { text: "recruiting active players", styleId: "small-text" },
    ],
  },
  {
    id: "tiktok-creator",
    label: "TikTok Creator",
    platform: "tiktok",
    lines: [
      { text: "daily edits", styleId: "bold-script" },
      { text: "new video every night", styleId: "small-text" },
    ],
  },
  {
    id: "discord-gamer",
    label: "Discord Gamer",
    platform: "discord",
    lines: [
      { text: "GG WP", styleId: "bold-sans" },
      { text: "─ ✦ ─", styleId: PLAIN_STYLE_ID, kind: "divider" },
      { text: "fps · anime · late night lobbies", styleId: "small-text" },
      { text: "dm open for squad", styleId: "sans-italic" },
    ],
  },
  {
    id: "urdu-poetry",
    label: "Urdu Poetry",
    platform: "instagram",
    lines: [
      { text: "دل کی بات", styleId: PLAIN_STYLE_ID },
      { text: "♡ ───── ♡", styleId: PLAIN_STYLE_ID, kind: "divider" },
      { text: "خواب · محبت · سکون", styleId: PLAIN_STYLE_ID },
    ],
  },
] as const;
