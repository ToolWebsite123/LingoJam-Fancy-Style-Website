import { platformLimit } from "@/lib/platform-limits";
import { splitGraphemes} from "@/lib/unicode/limits";

/**
* Vaporwave helpers (deep audit 15 Dec 2026): nobody combined an
* adjustable letter-spacing control that preserves word gaps, a
* selectable katakana decoration picker with meanings, live
* username/bio fit verdicts, and gradient PNG/SVG export.
*/

export type VaporCase =
| "original"
| "upper"
| "lower"
| "title"
| "sentence"
| "alternating";

export const VAPOR_CASES: readonly { id: VaporCase; label: string}[] = [
{ id: "original", label: "Original"},
{ id: "upper", label: "UPPER"},
{ id: "lower", label: "lower"},
{ id: "title", label: "Title Case"},
{ id: "sentence", label: "Sentence case"},
{ id: "alternating", label: "aLtErNaTiNg"},
];

export function applyVaporCase(input: string, mode: VaporCase): string {
switch (mode) {
case "upper":
return input.replace(/[a-z]/g, (c) => c.toUpperCase());
case "lower":
return input.replace(/[A-Z]/g, (c) => c.toLowerCase());
case "title":
return input
.toLowerCase()
.replace(/(^|[^a-z0-9'])([a-z])/g, (_m, pre, c: string) => pre + c.toUpperCase());
case "sentence": {
const lower = input.toLowerCase();
return lower.replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase());
}
case "alternating": {
let i = 0;
return input.replace(/[A-Za-z]/g, (c) =>
i++ % 2 === 0? c.toLowerCase(): c.toUpperCase(),
);
}
default:
return input;
}
}

/** Printable ASCII -> fullwidth (U+FF01–U+FF5E); space -> ideographic. */
export function toFullwidthText(input: string): string {
return Array.from(input)
.map((ch) => {
const code = ch.codePointAt(0)?? 0;
if (ch === " ") return "　";
if (code >= 0x21 && code <= 0x7e)
return String.fromCodePoint(code + 0xfee0);
return ch;
})
.join("");
}

export interface VaporOptions {
/** Letter gap level 0–4 (0 = compact fullwidth). */
spacing?: number;
caseMode?: VaporCase;
/** Fullwidth glyphs (true) or plain ASCII letters (false). */
fullwidth?: boolean;
/** Joiner placed between letters instead of spaces, e.g. "・". */
joiner?: string;
}

/**
* Core vaporwave transform. Word gaps are always wider than letter
* gaps (ideographic space + extra), so word boundaries never
* collapse — the bug FancyTextGenie/LingoFonts spaced styles had.
* Urdu/emoji graphemes are never split apart.
*/
export function vaporwaveText(input: string, options: VaporOptions = {}): string {
const { spacing = 1, caseMode = "original", fullwidth = true, joiner} = options;
if (!input.trim()) return "";
// Never split connected Arabic/Urdu script apart.
if (/\p{Script=Arabic}/u.test(input) && !/[\x21-\x7E]/.test(input))
return input;
const cased = applyVaporCase(input, caseMode);
const letterGap = joiner?? " ".repeat(Math.max(0, Math.min(4, spacing)));
const wordGap = joiner
? `　${joiner}　`
: `　${" ".repeat(Math.max(0, Math.min(4, spacing)) + 1)}`;
return cased
.split("\n")
.map((line) =>
line
.split(/ +/)
.filter(Boolean)
.map((word) => {
if (/\p{Script=Arabic}/u.test(word)) return word;
const styled = fullwidth ? toFullwidthText(word) : word;
return splitGraphemes(styled).join(letterGap);
})
.join(wordGap),
)
.join("\n");
}

export interface KatakanaWord {
id: string;
katakana: string;
romaji: string;
meaning: string;
}

/** Real katakana words with meanings (MuxGen parity, expanded). */
export const KATAKANA_WORDS: readonly KatakanaWord[] = [
{ id: "neon", katakana: "ネオン", romaji: "neon", meaning: "neon"},
{ id: "vaporwave", katakana: "ヴェイパーウェイヴ", romaji: "veipāweivu", meaning: "vaporwave"},
{ id: "dream", katakana: "ドリーム", romaji: "dorīmu", meaning: "dream"},
{ id: "midnight", katakana: "ミッドナイト", romaji: "middonaito", meaning: "midnight"},
{ id: "city", katakana: "シティ", romaji: "shiti", meaning: "city"},
{ id: "drive", katakana: "ドライブ", romaji: "doraibu", meaning: "drive"},
{ id: "sunset", katakana: "サンセット", romaji: "sansetto", meaning: "sunset"},
{ id: "retro", katakana: "レトロ", romaji: "retoro", meaning: "retro"},
{ id: "future", katakana: "フューチャー", romaji: "fyūchā", meaning: "future"},
{ id: "paradise", katakana: "パラダイス", romaji: "paradaisu", meaning: "paradise"},
{ id: "hotel", katakana: "ホテル", romaji: "hoteru", meaning: "hotel"},
{ id: "plastic", katakana: "プラスチック", romaji: "purasuchikku", meaning: "plastic"},
{ id: "love", katakana: "ラブ", romaji: "rabu", meaning: "love"},
{ id: "heart", katakana: "ハート", romaji: "hāto", meaning: "heart"},
{ id: "star", katakana: "スター", romaji: "sutā", meaning: "star"},
{ id: "moon", katakana: "ムーン", romaji: "mūn", meaning: "moon"},
{ id: "wave", katakana: "ウェイヴ", romaji: "weivu", meaning: "wave"},
{ id: "aesthetic", katakana: "エステティック", romaji: "esutetikku", meaning: "aesthetic"},
];

export const VAPOR_FRAMES: readonly {
id: string;
label: string;
wrap: readonly [string, string];
}[] = [
{ id: "shade", label: "░▒▓ Shade", wrap: ["░▒▓ ", " ▓▒░"]},
{ id: "jp-brackets", label: "\u3010 \u3011", wrap: ["\u3010 ", " \u3011"] },
{ id: "corner", label: "『 』", wrap: ["『 ", " 』"]},
{ id: "wave-lines", label: "〜 〜", wrap: ["〜 ", " 〜"]},
{ id: "stars", label: "☆ ☆", wrap: ["☆ ", " ☆"]},
{ id: "none", label: "No frame", wrap: ["", ""]},
];

export interface VaporCounts {
visible: number;
codePoints: number;
utf16: number;
xWeighted: number;
}

const WEIGHT_ONE = (cp: number) =>
cp <= 4351 || (cp >= 8192 && cp <= 8205) || (cp >= 8208 && cp <= 8223) || (cp >= 8242 && cp <= 8247);

/** Fullwidth/CJK/katakana count double on X; plain Latin counts 1. */
export function vaporCounts(text: string): VaporCounts {
let xWeighted = 0;
for (const grapheme of splitGraphemes(text)) {
if (/\p{Extended_Pictographic}/u.test(grapheme)) {
xWeighted += 2;
} else {
for (const ch of grapheme)
xWeighted += WEIGHT_ONE(ch.codePointAt(0)?? 0)? 1: 2;
}
}
return {
visible: splitGraphemes(text).length,
codePoints: Array.from(text).length,
utf16: text.length,
xWeighted,
};
}

export interface PlatformFit {
id: string;
label: string;
limit: number;
/** Which count the platform judges by. */
basis: "visible" | "utf16" | "xWeighted";
note: string;
}

/** Username/bio budgets vaporwave text is pasted into. */
export const VAPOR_PLATFORMS: readonly PlatformFit[] = [
{ id: "ig-name", label: "Instagram name", limit: platformLimit("instagramName"), basis: "utf16", note: "profile name field (reported; older guides say 64)"},
{ id: "ig-bio", label: "Instagram bio", limit: platformLimit("instagramBio"), basis: "utf16", note: "whole bio"},
{ id: "tiktok-name", label: "TikTok name", limit: platformLimit("tiktokNickname"), basis: "utf16", note: "display name"},
{ id: "tiktok-bio", label: "TikTok bio", limit: platformLimit("tiktokBio"), basis: "utf16", note: "whole bio"},
{ id: "x-name", label: "X display name", limit: platformLimit("xDisplayName"), basis: "xWeighted", note: "fullwidth counts double"},
{ id: "x-bio", label: "X bio", limit: platformLimit("xBio"), basis: "xWeighted", note: "fullwidth counts double"},
{ id: "discord-name", label: "Discord display name", limit: platformLimit("discordDisplayName"), basis: "utf16", note: "display name"},
{ id: "discord-bio", label: "Discord bio", limit: platformLimit("discordBio"), basis: "utf16", note: "about me"},
{ id: "spotify-playlist", label: "Spotify playlist title", limit: platformLimit("spotifyPlaylistTitle"), basis: "utf16", note: "playlist name"},
];

export function platformVerdict(
counts: VaporCounts,
platform: PlatformFit,
): { used: number; fits: boolean} {
const used = counts[platform.basis];
return { used, fits: used <= platform.limit};
}
