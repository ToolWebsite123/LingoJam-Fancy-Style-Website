import { platformLimit } from "@/lib/platform-limits";
import { countUnicodeCharacters} from "@/lib/unicode/limits";
import { PUBG_FILTER_GROUPS} from "@/lib/pubg/groups";
import { INVISIBLE_SPACES, trimSuggestion, type FfSymbol} from "@/lib/freefire/freefire";

export { PUBG_FILTER_GROUPS, INVISIBLE_SPACES, trimSuggestion};
export type PubgSymbol = FfSymbol;

/** All 144 curated PUBG/BGMI style ids (6 groups x 24, safe excluded). */
export const PUBG_STYLE_IDS: readonly string[] = PUBG_FILTER_GROUPS.filter(
(group) => group.id!== "all" && group.id!== "safe",
).flatMap((group) => [...group.styleIds]);

/**
* Nickname budget used on this page: 14 visible characters.
* Honest note: sources disagree — a competitor checker uses 4-14 while
* another FAQ claims 16. Neither was verified in-game, so the page
* budgets to the stricter 14 and says so.
*/
export const PUBG_NICK_LIMIT = platformLimit("pubgName");
export const PUBG_NICK_LIMIT_ALT = platformLimit("pubgNameAlt");
/** Clan/clan-tag/bio helper budgets — site-claimed, unverified in-game. */
export const PUBG_CLAN_LIMIT = platformLimit("pubgClan");
export const PUBG_CLAN_TAG_LIMIT = platformLimit("pubgClanTag");
export const PUBG_BIO_LIMIT = platformLimit("pubgBio");

export interface PubgCount {
visible: number;
utf16: number;
fitsVisible: boolean;
fitsUtf16: boolean;
}

/** Dual counting: visible graphemes + UTF-16 units (math letters double). */
export function countPubg(text: string, limit: number): PubgCount {
const visible = countUnicodeCharacters(text);
const utf16 = text.length;
return { visible, utf16, fitsVisible: visible <= limit, fitsUtf16: utf16 <= limit};
}

export function fitsPubgNick(text: string): boolean {
return countUnicodeCharacters(text) <= PUBG_NICK_LIMIT;
}

/** PUBG/BGMI-popular symbols with visible-length cost shown in picker. */
export const PUBG_SYMBOLS: readonly PubgSymbol[] = [
{ symbol: "『", label: "Bracket open", risk: "lower", note: "Pair with 』 — classic clan bracket"},
{ symbol: "』", label: "Bracket close", risk: "lower", note: "Pair with 『"},
{ symbol: "【", label: "Heavy bracket open", risk: "lower", note: "Pair with 】"},
{ symbol: "】", label: "Heavy bracket close", risk: "lower", note: "Pair with 【"},
{ symbol: "亗", label: "Crown mark", risk: "medium", note: "Very popular clan mark"},
{ symbol: "★", label: "Star", risk: "lower", note: "Classic geometric symbol"},
{ symbol: "彡", label: "Misan", risk: "medium", note: "Popular suffix, CJK glyph"},
{ symbol: "×", label: "Cross", risk: "lower", note: "Clan separator, e.g. OP×Shadow"},
{ symbol: "꧁", label: "Wing open", risk: "higher", note: "Javanese glyph, may box"},
{ symbol: "꧂", label: "Wing close", risk: "higher", note: "Javanese glyph, may box"},
{ symbol: "༺", label: "Ornate open", risk: "higher", note: "Tibetan glyph, may box"},
{ symbol: "༻", label: "Ornate close", risk: "higher", note: "Tibetan glyph, may box"},
{ symbol: "♔", label: "King", risk: "lower", note: "Chess glyph"},
{ symbol: "♕", label: "Queen", risk: "lower", note: "Chess glyph"},
{ symbol: "⚡", label: "Bolt", risk: "medium", note: "May render as emoji"},
{ symbol: "✦", label: "Sparkle", risk: "lower", note: "Classic geometric symbol"},
{ symbol: "☠", label: "Skull", risk: "medium", note: "May render as emoji"},
{ symbol: "❖", label: "Diamond", risk: "lower", note: "Geometric symbol"},
{ symbol: "々", label: "Repeat mark", risk: "medium", note: "CJK glyph"},
{ symbol: "♡", label: "Heart outline", risk: "lower", note: "Cute names"},
] as const;

export type PubgMode = "nickname" | "clan" | "clan-tag" | "bio";

export const PUBG_MODES: readonly { id: PubgMode; label: string; limit: number; hint: string}[] = [
{ id: "nickname", label: "Nickname", limit: PUBG_NICK_LIMIT, hint: "Player nickname budget (some sources say 16 — unverified)"},
{ id: "clan", label: "Clan", limit: PUBG_CLAN_LIMIT, hint: "Clan name helper (limit unverified)"},
{ id: "clan-tag", label: "Clan Tag", limit: PUBG_CLAN_TAG_LIMIT, hint: "Bracketed tag, e.g. 『OP』 (helper)"},
{ id: "bio", label: "Bio", limit: PUBG_BIO_LIMIT, hint: "Profile bio helper (limit unverified)"},
] as const;

/** Ready preset nick ideas, each within the 14 visible budget. */
export const PUBG_PRESET_NICKS: readonly { group: string; names: readonly string[]}[] = [
{ group: "Boys", names: ["『SHADOW』OP", "亗Headshot", "★SNIPER★", "꧁RAISTAR꧂", "亗LEGEND", "『VIPER』OP"]},
{ group: "Girls", names: ["♡QUEEN♡", "『Mochi』", "★Angel★", "꧁CUTIE꧂", "♕Princess", "『Luna』OP"]},
{ group: "Clan", names: ["亗LEGENDS", "『TITANS』", "★WARRIORS", "꧁EMPIRE꧂", "亗NO MERCY", "『SOUL』OP"]},
] as const;

/** Preset rows generated from the player's own input. */
export function generatedPubgPresets(input: string): readonly string[] {
const core = input.trim() || "Shadow OP";
return [`『${core}』`, `亗${core}`, `★${core}★`, `꧁${core}꧂`, `${core}彡`, `OP×${core}`];
}
