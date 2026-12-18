import { platformLimit } from "@/lib/platform-limits";
import { splitGraphemes} from "@/lib/unicode/limits";

/**
* Decorated Text core logic (audit 15 Dec 2026): nobody offered a true
* custom prefix + suffix builder, frame char-cost, or SVG. This module
* powers the builder panel; styles live in styles.ts.
*/

export interface DecorFrame {
id: string;
label: string;
category: string;
prefix: string;
suffix: string;
}

/** Expanded frame library for the builder (deduped by prefix+suffix). */
export const DECOR_FRAMES: readonly DecorFrame[] = [
{ id: "royal-wings", label: "Royal Wings", category: "Royal", prefix: "꧁༺ ", suffix: " ༻꧂"},
{ id: "crown-pair", label: "Crowns", category: "Royal", prefix: "♛ ", suffix: " ♛"},
{ id: "king-queen", label: "King Queen", category: "Royal", prefix: "♔ ", suffix: " ♕"},
{ id: "diamond-crown", label: "Diamond Crown", category: "Royal", prefix: "◥꧁ ", suffix: " ꧂◤"},
{ id: "laurel", label: "Laurel", category: "Royal", prefix: "❦ ", suffix: " ❦"},
{ id: "fleur", label: "Fleur", category: "Royal", prefix: "⚜ ", suffix: " ⚜"},
{ id: "star-wave", label: "Star Wave", category: "Stars", prefix: "★彡 ", suffix: " 彡★"},
{ id: "sparkle-pair", label: "Sparkles", category: "Stars", prefix: "✨ ", suffix: " ✨"},
{ id: "starlight", label: "Starlight", category: "Stars", prefix: "⋆｡°✩ ", suffix: " ✩°｡⋆"},
{ id: "moon-pair", label: "Moons", category: "Stars", prefix: "☾ ", suffix: " ☽"},
{ id: "comet", label: "Comet", category: "Stars", prefix: "☄ ", suffix: " ☄"},
{ id: "heart-soft", label: "Soft Hearts", category: "Cute", prefix: "♡₊˚ ", suffix: " ˚₊♡"},
{ id: "bow-pair", label: "Bows", category: "Cute", prefix: "୨୧ ", suffix: " ୨୧"},
{ id: "blossom", label: "Blossom", category: "Cute", prefix: "❀˖° ", suffix: " °˖❀"},
{ id: "butterfly", label: "Butterfly", category: "Cute", prefix: "˚ʚ ", suffix: " ɞ˚"},
{ id: "cloud", label: "Cloud", category: "Cute", prefix: "☁︎ ˚｡⋆ ", suffix: " ⋆｡˚ ☁︎"},
{ id: "teddy", label: "Teddy", category: "Cute", prefix: "ʕ•ᴥ•ʔ ", suffix: " ʕ•ᴥ•ʔ"},
{ id: "skull", label: "Skulls", category: "Dark", prefix: "☠ ", suffix: " ☠"},
{ id: "cross-dark", label: "Dark Cross", category: "Dark", prefix: "† ", suffix: " †"},
{ id: "bat", label: "Bats", category: "Dark", prefix: "🦇 ", suffix: " 🦇"},
{ id: "thorn", label: "Thorns", category: "Dark", prefix: "༺†༻ ", suffix: " ༺†༻"},
{ id: "void-eye", label: "Void Eye", category: "Dark", prefix: "👁 ", suffix: " 👁"},
{ id: "warrior", label: "Warrior", category: "Gaming", prefix: "꧁☬ ", suffix: " ☬꧂"},
{ id: "sniper", label: "Sniper", category: "Gaming", prefix: "◤✞ ", suffix: " ✞◥"},
{ id: "bolt", label: "Bolts", category: "Gaming", prefix: "⚡ ", suffix: " ⚡"},
{ id: "swords", label: "Swords", category: "Gaming", prefix: "⚔ ", suffix: " ⚔"},
{ id: "target", label: "Target", category: "Gaming", prefix: "◎ ", suffix: " ◎"},
{ id: "heavy-brackets", label: "Heavy Brackets", category: "Brackets", prefix: "\u3010 ", suffix: " \u3011" },
{ id: "corner-brackets", label: "Corner Brackets", category: "Brackets", prefix: "『", suffix: "』"},
{ id: "quote-frame", label: "Quotes", category: "Brackets", prefix: "❝ ", suffix: " ❞"},
{ id: "angle-frame", label: "Angles", category: "Brackets", prefix: "« ", suffix: " »"},
{ id: "soft-frame", label: "Soft Frame", category: "Brackets", prefix: "⊱ ", suffix: " ⊰"},
{ id: "shade", label: "Shade", category: "Aesthetic", prefix: "░▒▓ ", suffix: " ▓▒░"},
{ id: "wave-line", label: "Wave Line", category: "Aesthetic", prefix: "•´¯`•. ", suffix: ".•´¯`•"},
{ id: "divider-dots", label: "Dot Divider", category: "Aesthetic", prefix: "·:*¨༺ ", suffix: " ༻¨*:·"},
{ id: "music", label: "Music", category: "Aesthetic", prefix: "♪ ", suffix: " ♪"},
{ id: "none", label: "None", category: "Aesthetic", prefix: "", suffix: ""},
] as const;

export const DECOR_FRAME_CATEGORIES = [
...new Set(DECOR_FRAMES.map((f) => f.category)),
] as const;

/** Symbol palette for inserting into prefix/suffix fields. */
export const DECOR_SYMBOLS: readonly string[] = [
"★", "☆", "✩", "✧", "✨", "♡", "♥", "❀", "✿", "୨୧",
"♛", "♔", "♕", "꧁", "꧂", "༺", "༻", "☬", "⚡", "⚔",
"☾", "☽", "☁︎", "🦋", "🌸", "👑", "🔥", "💎", "🦇", "☠",
"†", "✞", "", "『", "』", "░", "▒", "▓", "♪",
"˚", "₊", "｡", "⋆", "彡", "·", "•", "—", "«", "»",
] as const;

export const BETWEEN_SEPARATORS: readonly { id: string; label: string; sep: string}[] = [
{ id: "none", label: "None", sep: ""},
{ id: "star", label: "★ Star", sep: "★"},
{ id: "flower", label: "✿ Flower", sep: "✿"},
{ id: "heart", label: "♡ Heart", sep: "♡"},
{ id: "bolt", label: "⚡ Bolt", sep: "⚡"},
{ id: "dot", label: "• Dot", sep: "•"},
{ id: "tilde", label: "~ Wave", sep: "~"},
{ id: "pipe", label: "| Pipe", sep: "|"},
{ id: "dash", label: "- Dash", sep: "-"},
{ id: "sparkle", label: "✧ Sparkle", sep: "✧"},
] as const;

/**
* Insert a separator between graphemes of each word (spaces kept).
* Urdu/Arabic words are left intact — joining letters must not split.
*/
export function betweenLetters(text: string, sep: string): string {
if (!sep) return text;
return text
.split(/(\s+)/)
.map((part) => {
if (!part || /^\s+$/.test(part)) return part;
if (/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(part)) {
return part;
}
return splitGraphemes(part).join(sep);
})
.join("");
}

/**
* Build decorated output. Never double-wraps: if the styled text already
* starts/ends with the exact prefix/suffix, they are not added again
* (the FancyTextGenie double-wrap bug from the audit).
*/
export function buildDecorated(
styledText: string,
prefix: string,
suffix: string,
): string {
if (!styledText) return "";
let out = styledText;
if (prefix &&!out.startsWith(prefix)) out = prefix + out;
if (suffix &&!out.endsWith(suffix)) out = out + suffix;
return out;
}

export interface DecorCounts {
graphemes: number;
utf16: number;
/** Extra graphemes the frame adds over the plain input. */
frameCost: number;
}

export function decorCounts(output: string, plainInput: string): DecorCounts {
const graphemes = splitGraphemes(output).length;
return {
graphemes,
utf16: output.length,
frameCost: Math.max(0, graphemes - splitGraphemes(plainInput).length),
};
}

export interface FitField {
id: string;
label: string;
limit: number;
}

/** Name/bio fields decorated text is pasted into (visible-char budgets). */
export const DECOR_FIT_FIELDS: readonly FitField[] = [
{ id: "ff-name", label: "Free Fire name", limit: platformLimit("freeFireName")},
{ id: "pubg-name", label: "PUBG/BGMI name", limit: platformLimit("pubgName")},
{ id: "roblox-display", label: "Roblox display", limit: platformLimit("robloxDisplayName")},
{ id: "discord-name", label: "Discord name", limit: platformLimit("discordNickname")},
{ id: "x-name", label: "X name", limit: platformLimit("xDisplayName")},
{ id: "tiktok-bio", label: "TikTok bio", limit: platformLimit("tiktokBio")},
{ id: "ig-bio", label: "Instagram bio", limit: platformLimit("instagramBio")},
{ id: "discord-bio", label: "Discord bio", limit: platformLimit("discordBio")},
] as const;

export function fitVerdicts(output: string) {
const n = splitGraphemes(output).length;
return DECOR_FIT_FIELDS.map((f) => ({...f, count: n, fits: n <= f.limit}));
}
