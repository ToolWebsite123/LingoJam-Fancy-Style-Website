import { platformLimit } from "@/lib/platform-limits";
import { getStyleById } from "@/lib/unicode/registry";

/**
 * Facebook helpers (deep audit 15 Dec 2026): nobody offered a live
 * post/profile mockup, a big-text colored-background post maker, or a
 * 101-char bio counter in the tool. Fancy Unicode letters are astral,
 * so counters show BOTH visible characters and UTF-16 units, labelled.
 */
export const FACEBOOK_BIO_LIMIT = platformLimit("facebookBio");
export const FACEBOOK_NAME_LIMIT = platformLimit("facebookName");
export const FACEBOOK_PAGE_NAME_LIMIT = platformLimit("facebookPageName");
export const FACEBOOK_GROUP_NAME_LIMIT = platformLimit("facebookGroupName");

export interface DualCount { visible: number; utf16: number }
export function dualCount(text: string): DualCount {
  return { visible: [...text].length, utf16: text.length };
}
export type LimitStatus = "fits" | "uncertain" | "over";
export function limitStatus(text: string, limit: number): LimitStatus {
  const { visible, utf16 } = dualCount(text);
  if (utf16 <= limit) return "fits";
  if (visible <= limit) return "uncertain";
  return "over";
}

/** Facebook profile names usually reject fancy Unicode / symbols. */
export function facebookNameWarning(text: string): string | null {
  if (!text.trim()) return null;
  if (/[^\p{L}\p{M}\p{N} .'-]/u.test(text) || /[\u{1D400}-\u{1D7FF}]/u.test(text)) {
    return "⚠️ Facebook profile names usually reject fancy letters and symbols — use styled text in your bio, posts and Page/group names instead.";
  }
  return null;
}

export interface FacebookPreset {
  id: string;
  label: string;
  group: "Announcement" | "Birthday" | "Sale" | "Question hooks";
  output: string;
}

function styled(id: string, text: string): string {
  return getStyleById(id)?.transform(text) ?? text;
}

/** Post presets generated from the user's own text (not static phrases). */
export function facebookPresets(input: string): FacebookPreset[] {
  const t = input.trim() || "Big Announcement";
  return [
    { id: "announce-bold", label: "Announcement · Bold", group: "Announcement", output: `📢 ${styled("bold-sans", t)} 📢` },
    { id: "announce-script", label: "Announcement · Script", group: "Announcement", output: `✨ ${styled("bold-script", t)} ✨\nDetails in the comments 👇` },
    { id: "announce-frame", label: "Announcement · Framed", group: "Announcement", output: `『 ${styled("small-caps", t)} 』` },
    { id: "birthday-script", label: "Birthday · Script", group: "Birthday", output: `🎂 ${styled("bold-script", t)} 🎂` },
    { id: "birthday-hearts", label: "Birthday · Hearts", group: "Birthday", output: `💖 ${styled("script", t)} 💖\nMany many happy returns! 🎉` },
    { id: "birthday-cute", label: "Birthday · Cute", group: "Birthday", output: `🌸 ${styled("bubble", t)} 🌸` },
    { id: "sale-bold", label: "Sale · Bold", group: "Sale", output: `🔥 ${styled("bold-sans", t)} 🔥\nLimited time only — order now! 🛍️` },
    { id: "sale-caps", label: "Sale · Small Caps", group: "Sale", output: `🏷️ ${styled("small-caps", t)} 🏷️` },
    { id: "sale-stars", label: "Sale · Stars", group: "Sale", output: `★彡 ${styled("bold", t)} 彡★` },
    { id: "question-hook", label: "Question · Hook", group: "Question hooks", output: `🤔 ${styled("bold-sans", t)}?\nComment your answer below 👇` },
    { id: "question-poll", label: "Question · Poll", group: "Question hooks", output: `📊 ${t} — Yes or No?\n👍 Yes · ❤️ No` },
    { id: "question-tag", label: "Question · Tag a friend", group: "Question hooks", output: `👀 ${styled("small-caps", t)}\nTag someone who needs to see this!` },
  ];
}

export interface FacebookBackground {
  id: string;
  label: string;
  /** 1 color = solid, 2 colors = diagonal gradient. */
  colors: readonly [string] | readonly [string, string];
  textColor: string;
}

/** Colored-background presets for the big-text post maker. */
export const FACEBOOK_BACKGROUNDS: readonly FacebookBackground[] = [
  { id: "fb-blue", label: "FB Blue", colors: ["#1877F2"], textColor: "#ffffff" },
  { id: "sunset", label: "Sunset", colors: ["#F97316", "#DB2777"], textColor: "#ffffff" },
  { id: "grape", label: "Grape", colors: ["#7C3AED", "#2563EB"], textColor: "#ffffff" },
  { id: "mint", label: "Mint", colors: ["#059669", "#0D9488"], textColor: "#ffffff" },
  { id: "rose", label: "Rose", colors: ["#F43F5E"], textColor: "#ffffff" },
  { id: "amber", label: "Amber", colors: ["#F59E0B"], textColor: "#1F2937" },
  { id: "night", label: "Night", colors: ["#111827", "#374151"], textColor: "#ffffff" },
  { id: "cream", label: "Cream", colors: ["#FFF7ED"], textColor: "#7C2D12" },
  { id: "pink", label: "Pink", colors: ["#EC4899", "#F472B6"], textColor: "#ffffff" },
  { id: "ocean", label: "Ocean", colors: ["#0284C7", "#06B6D4"], textColor: "#ffffff" },
  { id: "lime", label: "Lime", colors: ["#84CC16"], textColor: "#1A2E05" },
  { id: "maroon", label: "Maroon", colors: ["#800F3A", "#D94678"], textColor: "#ffffff" },
] as const;

/** Wrap big-post text into lines that fit maxWidth at the given font. */
export function wrapBigText(
  text: string,
  measure: (line: string) => number,
  maxWidth: number,
): string[] {
  const words = (text.trim() || "Big Announcement").split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && measure(candidate) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}
