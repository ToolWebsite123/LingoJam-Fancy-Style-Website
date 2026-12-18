import { platformLimit } from "@/lib/platform-limits";
import { countUnicodeCharacters} from "@/lib/unicode/limits";
import { ROBLOX_FILTER_GROUPS} from "@/lib/roblox/groups";

export { ROBLOX_FILTER_GROUPS};

/** All 144 curated Roblox display style ids (6 groups × 24, safe excluded). */
export const ROBLOX_STYLE_IDS: readonly string[] = ROBLOX_FILTER_GROUPS.filter(
(group) => group.id!== "all" && group.id!== "safe",
).flatMap((group) => [...group.styleIds]);

export const RB_USERNAME_MIN = 3;
export const RB_USERNAME_MAX = 20;
export const RB_DISPLAY_LIMIT = platformLimit("robloxDisplayName");
export const RB_BIO_LIMIT = platformLimit("robloxBio");
/** Group name budget — helper only, not verified in Roblox. */
export const RB_GROUP_LIMIT = platformLimit("robloxGroup");

export type RbMode = "username" | "display" | "bio" | "group";

export const RB_MODES: readonly {
id: RbMode;
label: string;
limit: number;
hint: string;
}[] = [
{ id: "username", label: "Username", limit: RB_USERNAME_MAX, hint: "@username 3–20, plain letters/numbers, one underscore"},
{ id: "display", label: "Display Name", limit: RB_DISPLAY_LIMIT, hint: "Styled display name budget"},
{ id: "bio", label: "Bio", limit: RB_BIO_LIMIT, hint: "About / bio text"},
{ id: "group", label: "Group", limit: RB_GROUP_LIMIT, hint: "Group name helper (limit unverified)"},
] as const;

export interface RbCount {
visible: number;
utf16: number;
fitsVisible: boolean;
fitsUtf16: boolean;
}

/** Honest dual counting — Roblox's exact counting is unverified here. */
export function countRb(text: string, limit: number): RbCount {
const visible = countUnicodeCharacters(text);
const utf16 = text.length;
return { visible, utf16, fitsVisible: visible <= limit, fitsUtf16: utf16 <= limit};
}

export function fitsRbDisplay(text: string): boolean {
return countUnicodeCharacters(text) <= RB_DISPLAY_LIMIT;
}

export interface UsernameCheck {
valid: boolean;
errors: string[];
}

/**
* Specific username rule errors (never a vague "invalid").
* Rules as commonly documented; availability is NOT checked here.
*/
export function checkUsername(raw: string): UsernameCheck {
const name = raw.trim().replace(/^@/, "");
const errors: string[] = [];
if (name.length === 0) errors.push("Username is empty — type 3–20 characters.");
if (name.length > 0 && name.length < RB_USERNAME_MIN)
errors.push(`Too short: ${name.length} characters — minimum is ${RB_USERNAME_MIN}.`);
if (name.length > RB_USERNAME_MAX)
errors.push(`Too long: ${name.length} characters — maximum is ${RB_USERNAME_MAX}.`);
if (/\s/.test(name)) errors.push("Spaces are not allowed — remove them or use one underscore.");
const fancy = [...name].filter((ch) =>!/[A-Za-z0-9_]/.test(ch));
if (fancy.length > 0)
errors.push(
`Only plain letters, numbers and one underscore are allowed — remove: ${[...new Set(fancy)].join(" ")} (fancy Unicode belongs in Display Name/Bio).`,
);
const underscores = (name.match(/_/g)?? []).length;
if (underscores > 1) errors.push(`Only one underscore is allowed — you have ${underscores}.`);
if (name.startsWith("_")) errors.push("Username cannot start with an underscore.");
if (name.endsWith("_")) errors.push("Username cannot end with an underscore.");
if (/^\d+$/.test(name)) errors.push("Username cannot be only numbers — add a letter.");
return { valid: errors.length === 0, errors};
}

/** Strip fancy/symbols down to a plain username candidate. */
export function sanitizeUsername(raw: string): string {
let out = raw
.normalize("NFKD")
.replace(/[\u0300-\u036f]/g, "")
.replace(/[^A-Za-z0-9_]/g, "");
out = out.replace(/^_+|_+$/g, "");
const firstUnderscore = out.indexOf("_");
if (firstUnderscore >= 0) {
out = out.slice(0, firstUnderscore + 1) + out.slice(firstUnderscore + 1).replace(/_/g, "");
}
out = out.replace(/^_+|_+$/g, "").slice(0, RB_USERNAME_MAX).replace(/_+$/g, "");
return out;
}

export type RbVibe = "cool" | "cute" | "dark" | "aesthetic" | "gaming" | "minimal";
export type RbLength = "short" | "medium" | "long";

export const RB_VIBES: readonly { id: RbVibe; label: string}[] = [
{ id: "cool", label: "Cool"},
{ id: "cute", label: "Cute"},
{ id: "dark", label: "Dark"},
{ id: "aesthetic", label: "Aesthetic"},
{ id: "gaming", label: "Gaming"},
{ id: "minimal", label: "Minimal"},
] as const;

const VIBE_WORDS: Record<RbVibe, { pre: string[]; post: string[]}> = {
cool: { pre: ["Its", "Real", "Not", "Just", "Hey", "Yo"], post: ["Blox", "Wave", "Vibes", "Mode", "Zone", "Club"]},
cute: { pre: ["Mochi", "Pudding", "Peachy", "Boba", "Mimi", "Coco"], post: ["Chan", "Paws", "Bear", "Bun", "Milk", "Plays"]},
dark: { pre: ["Dark", "Shadow", "Void", "Night", "Grim", "Raven"], post: ["Reaper", "Blox", "Soul", "Fang", "Crypt", "Wolf"]},
aesthetic: { pre: ["Soft", "Cloud", "Luna", "Velvet", "Honey", "Dreamy"], post: ["Aura", "Glow", "Skies", "Bloom", "Muse", "Hour"]},
gaming: { pre: ["Pro", "Clutch", "NoScope", "Turbo", "Pixel", "Quest"], post: ["Blox", "GG", "Plays", "Craft", "Loot", "Spawn"]},
minimal: { pre: ["", "Its", "By", "Mr", "Ms", "The"], post: ["", "HQ", "Co", "Lab", "Works", "Studio"]},
};

const LENGTH_RANGE: Record<RbLength, [number, number]> = {
short: [3, 8],
medium: [9, 14],
long: [15, 20],
};

function seededRandom(seed: number) {
let state = seed >>> 0 || 1;
return () => {
state = (state * 1664525 + 1013904223) >>> 0;
return state / 4294967296;
};
}

export interface UsernameGenOptions {
keyword: string;
vibe: RbVibe;
length: RbLength;
numbers: boolean;
underscore: boolean;
seed?: number;
count?: number;
}

/**
* 30 username ideas from keyword + vibe. Every idea passes checkUsername.
* Availability is NOT checked — Roblox signup is the only real check.
*/
export function generateUsernames(options: UsernameGenOptions): string[] {
const { vibe, length, numbers, underscore} = options;
const count = options.count?? 30;
const [min, max] = LENGTH_RANGE[length];
const keyword = sanitizeUsername(options.keyword) || "Blox";
const rand = seededRandom(
options.seed??
[...`${keyword}${vibe}${length}`].reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7),
);
const words = VIBE_WORDS[vibe];
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)]!;
const ideas = new Set<string>();

let guard = 0;
while (ideas.size < count && guard < count * 200) {
guard += 1;
const pattern = Math.floor(rand() * 5);
const pre = pick(words.pre);
const post = pick(words.post);
let core =
pattern === 0
? `${pre}${keyword}`
: pattern === 1
? `${keyword}${post}`
: pattern === 2
? `${pre}${keyword}${post}`
: pattern === 3
? `${keyword}${pick(words.post)}${pick(words.pre)}`
: `${pick(words.pre)}${pick(words.post)}${keyword}`;
if (underscore && core.length >= 5) {
const at = 2 + Math.floor(rand() * (core.length - 3));
core = `${core.slice(0, at)}_${core.slice(at)}`;
}
if (numbers) {
const num = String(Math.floor(rand() * 900) + (rand() > 0.5? 10: 0));
core = `${core}${num}`;
}
core = core.replace(/_+/g, "_").replace(/^_+|_+$/g, "");
if (core.length > max) core = core.slice(0, max).replace(/_+$/g, "");
if (core.length < min) continue;
if (!checkUsername(core).valid) continue;
ideas.add(core);
}
// Deterministic fillers if the keyword makes the range hard to hit.
let n = 1;
while (ideas.size < count) {
const base = `${keyword}${vibe === "cute"? "Mochi": "Blox"}${numbers? n: ""}${n > 1 &&!numbers? n: ""}`;
const candidate = base.slice(0, max).replace(/_+$/g, "");
if (candidate.length >= min && checkUsername(candidate).valid) ideas.add(candidate);
n += 1;
if (n > 500) break;
}
return [...ideas].slice(0, count);
}

export interface RbSymbol {
symbol: string;
label: string;
risk: "lower" | "medium" | "higher";
note: string;
}

/** Display-name symbols with visible-length cost shown in the picker. */
export const RB_SYMBOLS: readonly RbSymbol[] = [
{ symbol: "★", label: "Star", risk: "lower", note: "Classic geometric symbol"},
{ symbol: "✦", label: "Sparkle", risk: "lower", note: "Classic geometric symbol"},
{ symbol: "♡", label: "Heart outline", risk: "lower", note: "Cute display names"},
{ symbol: "♥", label: "Heart", risk: "lower", note: "May render as emoji"},
{ symbol: "『", label: "Bracket open", risk: "lower", note: "Pair with 』"},
{ symbol: "』", label: "Bracket close", risk: "lower", note: "Pair with 『"},
{ symbol: "\u3010", label: "Heavy bracket open", risk: "lower", note: "Pair with \u3011" },
{ symbol: "\u3011", label: "Heavy bracket close", risk: "lower", note: "Pair with \u3010" },
{ symbol: "■", label: "Block", risk: "lower", note: "Blocky Roblox feel"},
{ symbol: "□", label: "Block outline", risk: "medium", note: "Can look like a missing-glyph box"},
{ symbol: "♔", label: "King", risk: "lower", note: "Chess glyph"},
{ symbol: "♕", label: "Queen", risk: "lower", note: "Chess glyph"},
{ symbol: "⚡", label: "Bolt", risk: "medium", note: "May render as emoji"},
{ symbol: "☠", label: "Skull", risk: "medium", note: "May render as emoji"},
{ symbol: "×", label: "Cross", risk: "lower", note: "Separator"},
{ symbol: "꧁", label: "Wing open", risk: "higher", note: "Javanese glyph, may box"},
{ symbol: "꧂", label: "Wing close", risk: "higher", note: "Javanese glyph, may box"},
{ symbol: "༺", label: "Ornate open", risk: "higher", note: "Tibetan glyph, may box"},
{ symbol: "༻", label: "Ornate close", risk: "higher", note: "Tibetan glyph, may box"},
{ symbol: "彡", label: "Misan", risk: "medium", note: "CJK glyph suffix"},
] as const;

/** Preset rows generated from the player's own input. */
export function generatedDisplayPresets(input: string): readonly string[] {
const core = input.trim() || "Shadow Blox";
return [`『${core}』`, `★${core}★`, `♡${core}♡`, `꧁${core}꧂`, `${core}彡`, `■${core}■`];
}
