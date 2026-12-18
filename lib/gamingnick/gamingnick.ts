import { platformLimit } from "@/lib/platform-limits";
import { countUnicodeCharacters} from "@/lib/unicode/limits";
import { GAMINGNICK_FILTER_GROUPS} from "@/lib/gamingnick/groups";

export { GAMINGNICK_FILTER_GROUPS};

/** All 144 curated gaming nickname style ids (6 groups × 24, safe excluded). */
export const GAMINGNICK_STYLE_IDS: readonly string[] = GAMINGNICK_FILTER_GROUPS.filter(
(group) => group.id!== "all" && group.id!== "safe",
).flatMap((group) => [...group.styleIds]);

export type GnGameId = "free-fire" | "pubg-bgmi" | "roblox" | "discord" | "xbox" | "steam";

export interface GnGame {
id: GnGameId;
label: string;
short: string;
limit: number;
note: string;
}

/**
* Per-game nickname budgets. These are the commonly reported limits —
* exact counting (visible vs UTF-16) and current enforcement are
* unverified in-game here, so the UI labels them as budgets, not facts.
*/
export const GN_GAMES: readonly GnGame[] = [
{ id: "free-fire", label: "Free Fire", short: "FF", limit: platformLimit("freeFireName"), note: "Strictest budget — short names win"},
{ id: "pubg-bgmi", label: "PUBG / BGMI", short: "PUBG", limit: platformLimit("pubgName"), note: "Some sources say 16 — budgeted to 14"},
{ id: "roblox", label: "Roblox Display", short: "Roblox", limit: platformLimit("robloxDisplayName"), note: "Display name; @username is plain-only"},
{ id: "discord", label: "Discord", short: "Discord", limit: platformLimit("discordNickname"), note: "Server nickname budget"},
{ id: "xbox", label: "Xbox Gamertag", short: "Xbox", limit: platformLimit("xboxGamertag"), note: "Plain gamertag budget"},
{ id: "steam", label: "Steam", short: "Steam", limit: platformLimit("steamProfileName"), note: "Profile name budget"},
] as const;

export function getGnGame(id: GnGameId): GnGame {
return GN_GAMES.find((g) => g.id === id)?? GN_GAMES[0]!;
}

export interface GnCount {
visible: number;
utf16: number;
fitsVisible: boolean;
fitsUtf16: boolean;
}

/** Honest dual counting — each game's exact method is unverified here. */
export function countGn(text: string, limit: number): GnCount {
const visible = countUnicodeCharacters(text);
const utf16 = text.length;
return { visible, utf16, fitsVisible: visible <= limit, fitsUtf16: utf16 <= limit};
}

export function fitsGnGame(text: string, gameId: GnGameId): boolean {
return countUnicodeCharacters(text) <= getGnGame(gameId).limit;
}

/** Which games a styled name fits (visible budget), for the fits strip. */
export function gnFitsGames(text: string): GnGameId[] {
return GN_GAMES.filter((g) => countUnicodeCharacters(text) <= g.limit).map((g) => g.id);
}

export type GnVibe = "cool" | "dark" | "cute" | "aesthetic" | "pro" | "royal";

export const GN_VIBES: readonly { id: GnVibe; label: string}[] = [
{ id: "cool", label: "Cool"},
{ id: "dark", label: "Dark"},
{ id: "cute", label: "Cute"},
{ id: "aesthetic", label: "Aesthetic"},
{ id: "pro", label: "Pro Player"},
{ id: "royal", label: "Royal"},
] as const;

const VIBE_WORDS: Record<GnVibe, { pre: string[]; post: string[]}> = {
cool: { pre: ["Its", "Real", "Not", "Just", "Hey", "Yo", "Mr", "The"], post: ["Wave", "Vibes", "Mode", "Zone", "Club", "Fox", "Wolf", "Byte"]},
dark: { pre: ["Dark", "Shadow", "Void", "Night", "Grim", "Raven", "Blood", "Ghost"], post: ["Reaper", "Soul", "Fang", "Crypt", "Wolf", "Blade", "Hex", "Wraith"]},
cute: { pre: ["Mochi", "Pudding", "Peachy", "Boba", "Mimi", "Coco", "Honey", "Panda"], post: ["Chan", "Paws", "Bear", "Bun", "Milk", "Plays", "Pie", "Kitty"]},
aesthetic: { pre: ["Soft", "Cloud", "Luna", "Velvet", "Honey", "Dreamy", "Misty", "Pearl"], post: ["Aura", "Glow", "Skies", "Bloom", "Muse", "Hour", "Mist", "Dawn"]},
pro: { pre: ["Pro", "Clutch", "NoScope", "Turbo", "Pixel", "Quest", "Sniper", "Rush"], post: ["GG", "Plays", "Craft", "Loot", "Spawn", "Aim", "Shot", "King"]},
royal: { pre: ["King", "Queen", "Prince", "Lord", "Royal", "Crown", "Duke", "Saint"], post: ["Throne", "Crown", "Realm", "Empire", "Majesty", "Gold", "Elite", "Prime"]},
};

function seededRandom(seed: number) {
let state = seed >>> 0 || 1;
return () => {
state = (state * 1664525 + 1013904223) >>> 0;
return state / 4294967296;
};
}

export interface NicknameIdeaOptions {
keyword: string;
vibe: GnVibe;
numbers: boolean;
seed?: number;
count?: number;
}

/**
* 30 nickname ideas that ALWAYS contain the keyword (audit gap: rival
* generators ignored the keyword). Plain-text ideas; style them with the
* cards above. Availability in any game is NOT checked.
*/
export function generateNicknameIdeas(options: NicknameIdeaOptions): string[] {
const { vibe, numbers} = options;
const count = options.count?? 30;
const keyword =
options.keyword.trim().replace(/\s+/g, " ").slice(0, 20) || "Shadow";
const core = keyword.replace(/\s+/g, "");
const rand = seededRandom(
options.seed??
[...`${core}${vibe}`].reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7),
);
const words = VIBE_WORDS[vibe];
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)]!;
const ideas = new Set<string>();

let guard = 0;
while (ideas.size < count && guard < count * 300) {
guard += 1;
const pattern = Math.floor(rand() * 6);
const pre = pick(words.pre);
const post = pick(words.post);
let idea =
pattern === 0
? `${pre}${core}`
: pattern === 1
? `${core}${post}`
: pattern === 2
? `${pre}${core}${post}`
: pattern === 3
? `${core} ${post}`
: pattern === 4
? `${pre} ${core}`
: `${core}${pick(words.post)}${pick(words.pre)}`;
if (numbers) {
const num = String(Math.floor(rand() * 900) + (rand() > 0.5? 10: 0));
idea = `${idea}${num}`;
}
if (idea.length > 32) continue;
if (!idea.toLowerCase().includes(core.toLowerCase())) continue;
ideas.add(idea);
}
let n = 1;
while (ideas.size < count) {
const idea = `${core}${pick(words.post)}${numbers? n: ""}${n > 1 &&!numbers? n: ""}`;
if (idea.length <= 32) ideas.add(idea);
n += 1;
if (n > 500) break;
}
return [...ideas].slice(0, count);
}

/** Clan-tag frames: tag in, framed variants out (with visible cost). */
export const GN_TAG_FRAMES: readonly { id: string; label: string; wrap: (tag: string) => string}[] = [
{ id: "lenticular", label: "『TAG』", wrap: (t) => `『${t}』`},
{ id: "heavy", label: "\u3010TAG\u3011", wrap: (t) => `\u3010${t}\u3011`},
{ id: "square", label: "[TAG]", wrap: (t) => `[${t}]`},
{ id: "wings", label: "꧁TAG꧂ ⚠️", wrap: (t) => `꧁${t}꧂`},
{ id: "emblem", label: "亗TAG", wrap: (t) => `亗${t}`},
{ id: "star", label: "★TAG★", wrap: (t) => `★${t}★`},
{ id: "chevron", label: "»TAG«", wrap: (t) => `»${t}«`},
{ id: "cross", label: "TAG×", wrap: (t) => `${t}×`},
] as const;

export function buildClanTags(tag: string): { id: string; label: string; text: string; visible: number}[] {
const clean = (tag.trim() || "OP").slice(0, 8);
return GN_TAG_FRAMES.map((frame) => {
const text = frame.wrap(clean);
return { id: frame.id, label: frame.label, text, visible: countUnicodeCharacters(text)};
});
}

export interface GnSymbol {
symbol: string;
label: string;
risk: "lower" | "medium" | "higher";
note: string;
}

/** Nickname symbols with visible-length cost shown in the picker. */
export const GN_SYMBOLS: readonly GnSymbol[] = [
{ symbol: "★", label: "Star", risk: "lower", note: "Classic geometric symbol"},
{ symbol: "✦", label: "Sparkle", risk: "lower", note: "Classic geometric symbol"},
{ symbol: "♡", label: "Heart outline", risk: "lower", note: "Cute nicknames"},
{ symbol: "『", label: "Bracket open", risk: "lower", note: "Pair with 』"},
{ symbol: "』", label: "Bracket close", risk: "lower", note: "Pair with 『"},
{ symbol: "\u3010", label: "Heavy bracket open", risk: "lower", note: "Pair with \u3011" },
{ symbol: "\u3011", label: "Heavy bracket close", risk: "lower", note: "Pair with \u3010" },
{ symbol: "亗", label: "Emblem", risk: "medium", note: "Clan emblem prefix"},
{ symbol: "♔", label: "King", risk: "lower", note: "Chess glyph"},
{ symbol: "♕", label: "Queen", risk: "lower", note: "Chess glyph"},
{ symbol: "⚡", label: "Bolt", risk: "medium", note: "May render as emoji"},
{ symbol: "☠", label: "Skull", risk: "medium", note: "May render as emoji"},
{ symbol: "×", label: "Cross", risk: "lower", note: "Separator"},
{ symbol: "彡", label: "Misan", risk: "medium", note: "CJK glyph suffix"},
{ symbol: "꧁", label: "Wing open", risk: "higher", note: "Javanese glyph, may box"},
{ symbol: "꧂", label: "Wing close", risk: "higher", note: "Javanese glyph, may box"},
{ symbol: "༺", label: "Ornate open", risk: "higher", note: "Tibetan glyph, may box"},
{ symbol: "༻", label: "Ornate close", risk: "higher", note: "Tibetan glyph, may box"},
{ symbol: "☬", label: "Adi Shakti", risk: "higher", note: "May box in slim game fonts"},
{ symbol: "⚔", label: "Swords", risk: "medium", note: "May render as emoji"},
] as const;

/** Preset rows generated from the player's own input. */
export function generatedNicknamePresets(input: string): readonly string[] {
const core = input.trim() || "Shadow Wolf";
return [`『${core}』`, `★${core}★`, `亗${core}`, `꧁${core}꧂`, `${core}彡`, `\u3010${core}\u3011`];
}
