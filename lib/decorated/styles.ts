import type { TextStyle} from "@/types/style";
import {
toBoldFraktur,
toBoldSans,
toBoldScript,
toBubble,
toDoubleStruck,
toFullwidth,
toMonospace,
toScript,
toSmallCaps,
} from "@/lib/unicode/transforms";
import { betweenLetters, buildDecorated} from "@/lib/decorated/decorated";

type StyleConfig = Omit<TextStyle, "example">;
type Inner = "plain" | "script" | "bold-script" | "bold-sans" | "fraktur" | "small-caps" | "fullwidth" | "bubble" | "mono" | "double";

const INNERS: Record<Inner, (s: string) => string> = {
plain: (s) => s,
script: toScript,
"bold-script": toBoldScript,
"bold-sans": toBoldSans,
fraktur: toBoldFraktur,
"small-caps": toSmallCaps,
fullwidth: toFullwidth,
bubble: toBubble,
mono: toMonospace,
double: toDoubleStruck,
};

// [id, name, prefix, suffix, inner, betweenSep?]
type Tuple = [string, string, string, string, Inner, string?];

function decorStyle(t: Tuple, risky = false): StyleConfig {
const [id, name, prefix, suffix, inner, sep] = t;
return {
id,
name,
category: "decorative",
categories: ["symbols-borders"],
keywords: ["decorated", "frame", "border", name.toLowerCase()],
slug: "/decorated-text-generator",
description: `${name} — decorated text with a ready-made frame you can copy and paste anywhere.`,
compatibilityNotes: risky
? "Ornate or emoji frame glyphs may show as boxes in some games and older fonts — preview before a paid name change."
: "Frame symbols are widely supported; plain inner text keeps Urdu, Arabic and emoji untouched.",
transform: (input: string) =>
input.trim()
? buildDecorated(betweenLetters(INNERS[inner](input), sep?? ""), prefix, suffix)
: "",
supportsNonLatinDecoration: true,
};
}

const ROYAL: Tuple[] = [
["decor-royal-wings", "Royal Wing Frame", "꧁༺ ", " ༻꧂", "plain"],
["decor-royal-script", "Royal Star Script", "꧁༺✦ ", " ✦༻꧂", "script"],
["decor-royal-bold", "Royal Bold", "꧁༺ ", " ༻꧂", "bold-sans"],
["decor-crown-script", "Crown Script", "♛✦ ", " ✦♛", "script"],
["decor-crown-bold", "Crown Bold", "♛★ ", " ★♛", "bold-sans"],
["decor-king-queen", "King Queen", "♔ ", " ♕", "plain"],
["decor-queen-script", "Queen Script", "♕ ", " ♕", "bold-script"],
["decor-diamond-crown", "Diamond Crown", "◥꧁ ", " ꧂◤", "plain"],
["decor-diamond-bold", "Diamond Wing Bold", "◥꧁ ", " ꧂◤", "bold-sans"],
["decor-laurel", "Laurel Wreath", "❦ ", " ❦", "plain"],
["decor-laurel-script", "Laurel Script", "❦ ", " ❦", "script"],
["decor-fleur", "Fleur Royal", "⚜ ", " ⚜", "plain"],
["decor-fleur-caps", "Fleur Caps", "⚜ ", " ⚜", "small-caps"],
["decor-royal-double", "Royal Double", "꧁♛ ", " ♛꧂", "plain"],
["decor-palace", "Palace Gate", "༺♔༻ ", " ༺♔༻", "plain"],
["decor-throne", "Throne", "♜ ", " ♜", "bold-sans"],
["decor-scepter", "Scepter", "♚ ", " ♚", "plain"],
["decor-royal-mono", "Royal Mono", "꧁ ", " ꧂", "mono"],
["decor-crown-between", "Crown Between", "♛ ", " ♛", "plain", "·"],
["decor-royal-stars", "Royal Stars", "꧁★ ", " ★꧂", "plain"],
["decor-imperial", "Imperial", "༒ ", " ༒", "fraktur"],
];

const CUTE: Tuple[] = [
["decor-cute-bow-script", "Bow Script", "୨୧♡ ", " ♡୨୧", "script"],
["decor-cute-heart-bubble", "Double Heart Bubble", "♡♥ ", " ♥♡", "bubble"],
["decor-cute-blossom-script", "Blossom Script", "❀˖° ", " °˖❀", "bold-script"],
["decor-cute-cloud-script", "Cloud Script", "☁︎ ˚｡⋆ ", " ⋆｡˚ ☁︎", "script"],
["decor-cute-flower-bubble", "Flower Pair Bubble", "✿❀ ", " ❀✿", "bubble"],
["decor-cute-teddy", "Teddy Bear", "ʕ•ᴥ•ʔ ", " ʕ•ᴥ•ʔ", "plain"],
["decor-cute-cat", "Kitty", "ฅ^•ﻌ•^ฅ ", " ฅ^•ﻌ•^ฅ", "plain"],
["decor-cute-bunny", "Bunny", "(\\_/) ", " (\\_/)", "plain"],
["decor-cute-butterfly", "Butterfly Script", "˚ʚ ", " ɞ˚", "script"],
["decor-cute-strawberry", "Strawberry", "🍓 ", " 🍓", "plain"],
["decor-cute-cherry", "Cherry", "🍒 ", " 🍒", "bold-script"],
["decor-cute-ribbon-hearts", "Ribbon Hearts", "🎀♡ ", " ♡🎀", "plain"],
["decor-cute-sparkle-hearts", "Sparkle Hearts", "♡✧ ", " ✧♡", "script"],
["decor-cute-pastel", "Pastel Dream", "˚₊· ͟͟͞͞➳❥ ", " ❥➳͟͟͞͞·₊˚", "plain"],
["decor-cute-moon-hearts", "Moon Hearts", "☾♡ ", " ♡☽", "plain"],
["decor-cute-star-hearts", "Star Hearts", "★♡ ", " ♡★", "bubble"],
["decor-cute-between-hearts", "Between Hearts", "♡ ", " ♡", "plain", "♡"],
];

const DARK: Tuple[] = [
["decor-dark-skull", "Skull Frame", "☠ ", " ☠", "plain"],
["decor-dark-skull-gothic", "Skull Cross Gothic", "☠† ", " †☠", "fraktur"],
["decor-dark-cross", "Dark Cross", "†☠ ", " ☠†", "fraktur"],
["decor-dark-thorn", "Thorn Crown", "༺†༻ ", " ༺†༻", "plain"],
["decor-dark-bat", "Bat Wings", "🦇 ", " 🦇", "plain"],
["decor-dark-void", "Void Eye", "👁 ", " 👁", "plain"],
["decor-dark-moon", "Dark Moon", "☾† ", " †☽", "fraktur"],
["decor-dark-raven", "Raven", "🖤 ", " 🖤", "bold-sans"],
["decor-dark-rose", "Black Rose", "🥀🖤 ", " 🖤🥀", "script"],
["decor-dark-coffin", "Coffin", "⚰ ", " ⚰", "plain"],
["decor-dark-spider", "Spider Web", "🕸 ", " 🕸", "plain"],
["decor-dark-flame", "Dark Flame", "🖤🔥 ", " 🔥🖤", "bold-sans"],
["decor-dark-scythe", "Scythe", "༺☠༻ ", " ༺☠༻", "fraktur"],
["decor-dark-666", "Cursed Mark", "†666† ", " †666†", "plain"],
["decor-dark-between-cross", "Between Crosses", "† ", " †", "plain", "†"],
["decor-dark-grave", "Graveyard", "🪦 ", " 🪦", "plain"],
["decor-dark-pumpkin", "Pumpkin", "🎃 ", " 🎃", "bold-script"],
["decor-dark-ghost", "Ghost", "👻 ", " 👻", "plain"],
["decor-dark-chain", "Chains", "⛓ ", " ⛓", "bold-sans"],
["decor-dark-dagger", "Daggers", "🗡 ", " 🗡", "plain"],
["decor-dark-abyss", "Abyss", "༺🖤༻ ", " ༺🖤༻", "fraktur"],
["decor-dark-nightmare", "Nightmare", "☠† ", " †☠", "bold-sans"],
];

const GAMING: Tuple[] = [
["decor-game-warrior", "Warrior Frame", "꧁☬ ", " ☬꧂", "plain"],
["decor-game-warrior-bold", "Warrior Bold", "꧁☬ ", " ☬꧂", "bold-sans"],
["decor-game-sniper", "Sniper Cross", "◤✞ ", " ✞◥", "plain"],
["decor-game-sniper-bold", "Sniper Bold", "◤✞ ", " ✞◥", "bold-sans"],
["decor-game-bolt", "Lightning", "⚡★ ", " ★⚡", "bold-sans"],
["decor-game-swords", "Crossed Swords", "⚔ ", " ⚔", "plain"],
["decor-game-target", "Target Lock", "◎ ", " ◎", "bold-sans"],
["decor-game-fire", "Fire Frame", "🔥 ", " 🔥", "bold-sans"],
["decor-game-diamond", "Diamond Rank", "💎 ", " 💎", "plain"],
["decor-game-trophy", "Trophy", "🏆 ", " 🏆", "bold-sans"],
["decor-game-controller", "Controller", "🎮 ", " 🎮", "plain"],
["decor-game-headshot", "Headshot", "⌖ ", " ⌖", "bold-sans"],
["decor-game-pro", "Pro Player", "亗★ ", " ★亗", "plain"],
["decor-game-pro-bold", "Pro Bold", "亗 ", " 亗", "bold-sans"],
["decor-game-legend", "Legend", "꧁⚡ ", " ⚡꧂", "bold-sans"],
["decor-game-booyah", "Booyah", "★彡🔥 ", " 🔥彡★", "bold-sans"],
["decor-game-chicken", "Chicken Dinner", "🍗 ", " 🍗", "plain"],
["decor-game-skull-pro", "Skull Pro", "☠亗 ", " 亗☠", "bold-sans"],
["decor-game-between-bolts", "Between Bolts", "⚡ ", " ⚡", "plain", "⚡"],
["decor-game-mono", "Terminal Pro", "» ", " «", "mono"],
["decor-game-clan", "Clan Tag", "『OP』 ", " 『OP』", "bold-sans"],
["decor-game-ace", "Ace Rank", "♠ ", " ♠", "bold-sans"],
];

const AESTHETIC: Tuple[] = [
["decor-aes-shade", "Shade Blocks", "░▒▓ ", " ▓▒░", "plain"],
["decor-aes-shade-wide", "Shade Wide", "░▒▓ ", " ▓▒░", "fullwidth"],
["decor-aes-wave", "Retro Wave Frame", "•´¯`•. ", ".•´¯`•", "plain"],
["decor-aes-divider", "Dot Divider", "·:*¨༺ ", " ༻¨*:·", "script"],
["decor-aes-music", "Music Notes", "♪ ", " ♪", "plain"],
["decor-aes-music-script", "Music Script", "♫ ", " ♫", "bold-script"],
["decor-aes-moon-stars", "Moon Stars", "☾⋆ ", " ⋆☽", "plain"],
["decor-aes-sparkle-wide", "Sparkle Wide", "✧ ", " ✧", "fullwidth"],
["decor-aes-soft-caps", "Soft Caps", "˚₊· ", " ·₊˚", "small-caps"],
["decor-aes-dream", "Dreamy", "✿.｡.:* ", " *:.｡.✿", "script"],
["decor-aes-angel", "Angel Wings", "꒰ঌ ", " ໒꒱", "plain"],
["decor-aes-angel-script", "Angel Script", "꒰ঌ ", " ໒꒱", "script"],
["decor-aes-butterfly-wide", "Butterfly Wide", "🦋 ", " 🦋", "fullwidth"],
["decor-aes-planet", "Planet", "🪐 ", " 🪐", "plain"],
["decor-aes-comet", "Comet Trail", "☄ ", " ☄", "script"],
["decor-aes-between-stars", "Between Stars", "✩ ", " ✩", "plain", "✩"],
["decor-aes-between-dots", "Between Dots", "· ", " ·", "small-caps", "·"],
["decor-aes-double", "Aesthetic Double", "✧･ﾟ: ", ":･ﾟ✧", "double"],
["decor-aes-sakura", "Sakura", "🌸 ", " 🌸", "script"],
["decor-aes-ocean", "Ocean Wave", "🌊 ", " 🌊", "plain"],
["decor-aes-sunset", "Sunset", "🌇 ", " 🌇", "bold-script"],
];

const FRAMED: Tuple[] = [
["decor-frame-corner", "Corner Frame", "『✦ ", " ✦』", "plain"],
["decor-frame-corner-bold", "Corner Bold", "『★ ", " ★』", "bold-sans"],
["decor-frame-heavy-bold", "Heavy Bold", "\u3010 ", " \u3011", "bold-sans"],
["decor-frame-quote", "Quote Frame", "❝✧ ", " ✧❞", "script"],
["decor-frame-angle", "Angle Frame", "«✦ ", " ✦»", "plain"],
["decor-frame-soft", "Soft Brackets", "⊱✦ ", " ✦⊰", "plain"],
["decor-frame-square", "Square Frame", "〖 ", " 〗", "plain"],
["decor-frame-tortoise", "Tortoise Frame", "〔✦ ", " ✦〕", "plain"],
["decor-frame-star-bold", "Star Trail Bold", "★彡 ", " 彡★", "bold-sans"],
["decor-frame-heart-script", "Heart Pair Script", "♥·♡ ", " ♡·♥", "script"],
["decor-frame-arrow-bold", "Arrow Pair Bold", "➤ ", " ◄", "bold-sans"],
["decor-frame-dash", "Dash Border", "— ", " —", "small-caps"],
["decor-frame-equals", "Equals Border", "═ ", " ═", "mono"],
["decor-frame-dots", "Dot Border", "··· ", " ···", "plain"],
["decor-frame-slash", "Slash Border", "// ", " //", "mono"],
["decor-frame-pipe", "Pipe Border", "| ", " |", "plain"],
["decor-frame-between-pipes", "Between Pipes", "| ", " |", "plain", "|"],
["decor-frame-between-stars", "Between Star Frame", "★ ", " ★", "bold-sans", "★"],
];

/**
* 121 new styles; with the 11 existing decorated styles the page lists
* 132 (6 categories × 22). Registry 1505 → 1626.
*/
export const DECORATED_STYLES: readonly StyleConfig[] = [
...ROYAL.map((t) => decorStyle(t, true)),
...CUTE.map((t) => decorStyle(t)),
...DARK.map((t) => decorStyle(t, true)),
...GAMING.map((t) => decorStyle(t, true)),
...AESTHETIC.map((t) => decorStyle(t)),
...FRAMED.map((t) => decorStyle(t)),
];

export const DECORATED_CATEGORY_IDS = {
royal: ["crown-decorated",...ROYAL.map((t) => t[0])],
cute: ["aesthetic-bow", "aesthetic-hearts", "blossom-frame", "cloud-dream", "flower-decorated",...CUTE.map((t) => t[0])],
dark: DARK.map((t) => t[0]),
gaming: GAMING.map((t) => t[0]),
aesthetic: ["starlight-frame",...AESTHETIC.map((t) => t[0])],
framed: ["bracket-decorated", "star-decorated", "heart-decorated", "arrow-decorated",...FRAMED.map((t) => t[0])],
} as const;
