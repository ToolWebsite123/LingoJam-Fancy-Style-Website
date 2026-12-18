import { platformLimit } from "@/lib/platform-limits";
import { getStyleById } from "@/lib/unicode/registry";

/**
 * WhatsApp helpers (deep audit 15 Dec 2026): nobody offered one-click
 * native markup, name/about counters, status/group modes, or a live
 * chat mockup. Limits below are WhatsApp's documented field limits;
 * fancy Unicode letters are astral, so counters show BOTH visible
 * characters and UTF-16 units, labelled.
 */
export const WHATSAPP_NAME_LIMIT = platformLimit("whatsappName");
export const WHATSAPP_ABOUT_LIMIT = platformLimit("whatsappAbout");
export const WHATSAPP_GROUP_NAME_LIMIT = platformLimit("whatsappGroupName");
export const WHATSAPP_GROUP_DESC_LIMIT = platformLimit("whatsappGroupDescription");
export const WHATSAPP_STATUS_CAPTION_LIMIT = platformLimit("whatsappStatusCaption");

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

export interface WhatsAppMarkup {
  id: string;
  label: string;
  /** Exact text to paste into WhatsApp. */
  output: string;
  /** How WhatsApp renders it (for the preview). */
  rendered: string;
  style: "bold" | "italic" | "strike" | "mono" | "bold-italic" | "bold-strike" | "italic-strike" | "all";
}

/** Native WhatsApp formatting: *bold* _italic_ ~strike~ ```mono``` and combos. */
export function whatsAppMarkup(input: string): WhatsAppMarkup[] {
  const t = input.trim() || "Hello WhatsApp";
  return [
    { id: "bold", label: "Bold *text*", output: `*${t}*`, rendered: t, style: "bold" },
    { id: "italic", label: "Italic _text_", output: `_${t}_`, rendered: t, style: "italic" },
    { id: "strike", label: "Strikethrough ~text~", output: `~${t}~`, rendered: t, style: "strike" },
    { id: "mono", label: "Monospace ```text```", output: "```" + t + "```", rendered: t, style: "mono" },
    { id: "bold-italic", label: "Bold Italic *_text_*", output: `*_${t}_*`, rendered: t, style: "bold-italic" },
    { id: "bold-strike", label: "Bold Strike *~text~*", output: `*~${t}~*`, rendered: t, style: "bold-strike" },
    { id: "italic-strike", label: "Italic Strike _~text~_", output: `_~${t}~_`, rendered: t, style: "italic-strike" },
    { id: "all", label: "All Combined *_~text~_*", output: `*_~${t}~_*`, rendered: t, style: "all" },
  ];
}

export interface WhatsAppPreset {
  id: string;
  label: string;
  group: "Status ideas" | "About lines" | "Group name frames" | "Wishes";
  output: string;
}

function styled(id: string, text: string): string {
  return getStyleById(id)?.transform(text) ?? text;
}

/** Presets generated from the user's own text (not static phrases). */
export function whatsAppPresets(input: string): WhatsAppPreset[] {
  const t = input.trim() || "Good Morning";
  return [
    { id: "status-script", label: "Status · Script", group: "Status ideas", output: `✿ ${styled("bold-script", t)} ✿` },
    { id: "status-sparkle", label: "Status · Sparkles", group: "Status ideas", output: `✨ ${styled("small-caps", t)} ✨` },
    { id: "status-moon", label: "Status · Moon", group: "Status ideas", output: `🌙 ${styled("script", t)} ⭐` },
    { id: "about-clean", label: "About · Clean", group: "About lines", output: styled("bold-sans", t) },
    { id: "about-heart", label: "About · Heart", group: "About lines", output: `♡ ${styled("small-text", t)} ♡` },
    { id: "about-minimal", label: "About · Minimal", group: "About lines", output: `· ${styled("aesthetic-spaced", t)} ·` },
    { id: "group-crown", label: "Group · Crown", group: "Group name frames", output: `👑 ${styled("bold-sans", t)} 👑` },
    { id: "group-brackets", label: "Group · Brackets", group: "Group name frames", output: `『 ${styled("bold", t)} 』` },
    { id: "group-stars", label: "Group · Stars", group: "Group name frames", output: `★彡 ${styled("small-caps", t)} 彡★` },
    { id: "wish-flower", label: "Wish · Flowers", group: "Wishes", output: `🌸 ${styled("bold-script", t)} 🌸` },
    { id: "wish-bold", label: "Wish · Bold", group: "Wishes", output: `*${t}* 🎉` },
    { id: "wish-hearts", label: "Wish · Hearts", group: "Wishes", output: `💚 ${styled("script", t)} 💚` },
  ];
}
