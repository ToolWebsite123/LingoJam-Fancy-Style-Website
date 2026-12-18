import { platformLimit } from "@/lib/platform-limits";
import { countUnicodeCharacters, splitGraphemes} from "@/lib/unicode/limits";
import { FREEFIRE_FILTER_GROUPS} from "@/lib/freefire/groups";

export { FREEFIRE_FILTER_GROUPS};

/** All 144 curated Free Fire style ids (6 groups × 24, safe group excluded). */
export const FREEFIRE_STYLE_IDS: readonly string[] =
FREEFIRE_FILTER_GROUPS.filter(
(group) => group.id!== "all" && group.id!== "safe",
).flatMap((group) => [...group.styleIds]);

export const FF_NICK_LIMIT = platformLimit("freeFireName");
export const FF_GUILD_LIMIT = platformLimit("freeFireGuild");
export const FF_GUILD_TAG_LIMIT = platformLimit("freeFireGuildTag");
/** Bio helper budget — site-claimed, not verified in-game. */
export const FF_BIO_LIMIT = platformLimit("freeFireBio");

export interface FfCount {
/** Visible grapheme clusters — what a player sees. */
visible: number;
/** UTF-16 code units — styled math letters count double. */
utf16: number;
fitsVisible: boolean;
fitsUtf16: boolean;
}

/**
* Honest dual counting: Free Fire's exact counting method is unverified
* (no in-game test), so both visible graphemes and UTF-16 units are
* shown against the limit instead of claiming one is correct.
*/
export function countFf(text: string, limit: number): FfCount {
const visible = countUnicodeCharacters(text);
const utf16 = text.length;
return {
visible,
utf16,
fitsVisible: visible <= limit,
fitsUtf16: utf16 <= limit,
};
}

export function fitsFfNick(text: string): boolean {
return countUnicodeCharacters(text) <= FF_NICK_LIMIT;
}

/**
* Auto-trim suggestion for an over-budget nickname: first try dropping
* trailing frame symbols, then trim graphemes from the end of the core
* so the result fits the visible 12-char budget. Suggestion only —
* the player copies it if they like it.
*/
export function trimSuggestion(text: string, limit = FF_NICK_LIMIT): string {
if (countUnicodeCharacters(text) <= limit) return text;
const graphemes = splitGraphemes(text);
// Drop leading/trailing non-alphanumeric frame graphemes first.
let start = 0;
let end = graphemes.length;
const isCore = (g: string) => /[\p{L}\p{N}]/u.test(g);
while (end - start > limit && start < end &&!isCore(graphemes[start]!)) start++;
while (end - start > limit && end > start &&!isCore(graphemes[end - 1]!)) end--;
const core = graphemes.slice(start, end);
return core.slice(0, limit).join("");
}

export interface FfSymbol {
symbol: string;
label: string;
/** Honest box-risk label — in-game rendering unverified. */
risk: "lower" | "medium" | "higher";
note: string;
}

/** FF-popular symbols with visible-length cost shown in the picker. */
export const FF_SYMBOLS: readonly FfSymbol[] = [
{ symbol: "★", label: "Star", risk: "lower", note: "Classic geometric symbol"},
{ symbol: "彡", label: "Misan", risk: "medium", note: "Popular FF suffix, CJK glyph"},
{ symbol: "『", label: "Bracket open", risk: "lower", note: "Pair with 』"},
{ symbol: "』", label: "Bracket close", risk: "lower", note: "Pair with 『"},
{ symbol: "【", label: "Heavy bracket open", risk: "lower", note: "Pair with 】"},
{ symbol: "】", label: "Heavy bracket close", risk: "lower", note: "Pair with 【"},
{ symbol: "꧁", label: "Wing open", risk: "higher", note: "Javanese glyph, may box"},
{ symbol: "꧂", label: "Wing close", risk: "higher", note: "Javanese glyph, may box"},
{ symbol: "亗", label: "Crown mark", risk: "medium", note: "Very popular clan mark"},
{ symbol: "♔", label: "King", risk: "lower", note: "Chess glyph"},
{ symbol: "♕", label: "Queen", risk: "lower", note: "Chess glyph"},
{ symbol: "⚡", label: "Bolt", risk: "medium", note: "May render as emoji"},
{ symbol: "✦", label: "Sparkle", risk: "lower", note: "Classic geometric symbol"},
{ symbol: "×", label: "Cross", risk: "lower", note: "Clan separator"},
{ symbol: "々", label: "Repeat mark", risk: "medium", note: "CJK glyph"},
{ symbol: "☠", label: "Skull", risk: "medium", note: "May render as emoji"},
{ symbol: "❖", label: "Diamond", risk: "lower", note: "Geometric symbol"},
{ symbol: "༺", label: "Ornate open", risk: "higher", note: "Tibetan glyph, may box"},
{ symbol: "༻", label: "Ornate close", risk: "higher", note: "Tibetan glyph, may box"},
{ symbol: "♡", label: "Heart outline", risk: "lower", note: "Cute names"},
] as const;

export const INVISIBLE_SPACES = [
{
id: "hangul-filler",
label: "Invisible space U+3164",
char: "\u3164",
code: "U+3164 Hangul Filler",
},
{
id: "nbsp",
label: "Invisible space U+00A0",
char: "\u00A0",
code: "U+00A0 No-Break Space",
},
] as const;

export type FfMode = "nickname" | "guild" | "guild-tag" | "bio";

export const FF_MODES: readonly {
id: FfMode;
label: string;
limit: number;
hint: string;
}[] = [
{ id: "nickname", label: "Nickname", limit: FF_NICK_LIMIT, hint: "Player nickname budget"},
{ id: "guild", label: "Guild", limit: FF_GUILD_LIMIT, hint: "Guild name budget"},
{ id: "guild-tag", label: "Guild Tag", limit: FF_GUILD_TAG_LIMIT, hint: "Short clan tag"},
{ id: "bio", label: "Bio", limit: FF_BIO_LIMIT, hint: "Bio helper (limit unverified)"},
] as const;

/** Ready preset nick ideas (copyable as-is). */
export const FF_PRESET_NICKS: readonly { group: string; names: readonly string[]}[] = [
{
group: "Boys",
names: ["『SHADOW』", "亗Headshot", "★SNIPER★", "꧁RAISTAR꧂", "亗LEGEND", "『VIPER』"],
},
{
group: "Girls",
names: ["♡QUEEN♡", "『Mochi』", "★Angel★", "꧁CUTIE꧂", "♕Princess", "『Luna』"],
},
{
group: "Guild",
names: ["亗LEGENDS", "『TITANS』", "★WARRIORS", "꧁EMPIRE꧂", "", "亗NO MERCY"],
},
] as const;

/** Preset rows generated from the player's own input. */
export function generatedPresets(input: string): readonly string[] {
const core = input.trim() || "Shadow";
return [
`『${core}』`,
`亗${core}`,
`★${core}★`,
`꧁${core}꧂`,
`${core}彡`,
``,
];
}
