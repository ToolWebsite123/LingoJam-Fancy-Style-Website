import type { TextStyle} from "@/types/style";
import {
KATAKANA_WORDS,
toFullwidthText,
vaporwaveText,
type VaporOptions,
} from "@/lib/vaporwave/vaporwave";
import { splitGraphemes} from "@/lib/unicode/limits";
import {
toBubble,
toItalic,
toMonospace,
toScript,
toSmallText,
} from "@/lib/unicode/transforms";

type StyleConfig = Omit<TextStyle, "example">;

interface Variant extends VaporOptions {
wrap?: readonly [string, string];
transform?: (input: string) => string;
}

function variantStyle(id: string, name: string, variant: Variant): StyleConfig {
return {
id,
name,
category: "aesthetic",
categories: ["aesthetic", "decorative"],
keywords: ["vaporwave", "aesthetic", "fullwidth", "wide", "retro", name.toLowerCase()],
slug: "/vaporwave-text-generator",
description: `${name} — retro wide vaporwave typography with word gaps preserved.`,
compatibilityNotes:
"Fullwidth and katakana are long-supported BMP Unicode; emoji frames render on modern phones. Wide text counts double toward some platform limits.",
transform: (input: string) => {
if (!input.trim()) return "";
const body = variant.transform
? variant.transform(input)
: vaporwaveText(input, variant);
return variant.wrap? `${variant.wrap[0]}${body}${variant.wrap[1]}`: body;
},
supportsNonLatinDecoration: true,
};
}

function wordCaseStyle(
id: string,
name: string,
pick: (word: string, index: number, total: number) => string,
suffix = "",
): StyleConfig {
return variantStyle(id, name, {
transform: (input) =>
!/[A-Za-z]/.test(input)
? input
: input
.split("\n")
.map((line) => {
const words = line.split(/ +/).filter(Boolean);
return words
.map((word, i) => toFullwidthText(pick(word, i, words.length)))
.join("　");
})
.join("\n") + suffix,
});
}

const titleWord = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

const spacedWords = (text: string) =>
/\p{Script=Arabic}/u.test(text) && !/[\x21-\x7E]/.test(text)
? text
: text
.split(/ +/)
.filter(Boolean)
.map((word) =>
/\p{Script=Arabic}/u.test(word)
? word
: splitGraphemes(word).join(" "),
)
.join("　 ");

const replaceStyle =
(pairs: readonly (readonly [string, string])[]) =>
(input: string) => {
let out = vaporwaveText(input, { spacing: 1});
for (const [from, to] of pairs) out = out.split(from).join(to);
return out;
};

/**
* 101 new vaporwave variants. With 31 existing registry styles
* (fullwidth family, spaced family, aesthetic staples) the page
* lists 132 in 6 categories × 22. Registry grows 1316 → 1417.
*/
export const VAPORWAVE_STYLES: readonly StyleConfig[] = [
// ---- Fullwidth (6 new; 16 existing lead in groups.ts) ----
wordCaseStyle("vapor-fullwidth-upper-first", "Fullwidth Loud First", (w, i) =>
i === 0 ? w.toUpperCase() : titleWord(w), "\u3000\uff01"),
wordCaseStyle("vapor-fullwidth-lower-first", "Fullwidth Soft First", (w, i) =>
i === 0 ? w.toLowerCase() : titleWord(w), "\u3000\uff1f"),
wordCaseStyle("vapor-fullwidth-upper-last", "Fullwidth Loud Last", (w, i, n) =>
i === n - 1 ? w.toUpperCase() : titleWord(w), "\u3000\uff0e"),
wordCaseStyle("vapor-fullwidth-lower-last", "Fullwidth Soft Last", (w, i, n) =>
i === n - 1 ? w.toLowerCase() : titleWord(w), "\u3000\uff0c"),
wordCaseStyle("vapor-fullwidth-word-pulse", "Fullwidth Word Pulse", (w, i) =>
i % 2 === 0 ? w.toUpperCase() : titleWord(w), "\u3000\u301c"),
wordCaseStyle("vapor-fullwidth-word-pulse-soft", "Fullwidth Soft Pulse", (w, i) =>
i % 2 === 0 ? w.toLowerCase() : titleWord(w), "\u3000\u30fb"),

// ---- Spaced (11 new; 11 existing lead) ----
variantStyle("vapor-spaced-1", "Vaporwave Spaced", { spacing: 1}),
variantStyle("vapor-spaced-2", "Vaporwave Wide Spaced", { spacing: 2}),
variantStyle("vapor-spaced-3", "Vaporwave Extra Wide", { spacing: 3}),
variantStyle("vapor-spaced-4", "Vaporwave Ultra Wide", { spacing: 4}),
variantStyle("vapor-spaced-caps", "Vaporwave Spaced Caps", { spacing: 1, caseMode: "upper"}),
variantStyle("vapor-spaced-lower", "Vaporwave Spaced Lower", { spacing: 1, caseMode: "lower"}),
variantStyle("vapor-spaced-title", "Vaporwave Spaced Title Stars", { spacing: 1, caseMode: "title", wrap: ["\u2726 ", " \u2726"] }),
variantStyle("vapor-spaced-sentence", "Vaporwave Spaced Sentence", { spacing: 1, caseMode: "sentence"}),
variantStyle("vapor-spaced-alternating", "Vaporwave Spaced Alternating", { spacing: 1, caseMode: "alternating"}),
variantStyle("vapor-spaced-plain", "Aesthetic Plain Spaced", { spacing: 2, fullwidth: false}),
variantStyle("vapor-spaced-plain-caps", "Aesthetic Plain Caps", { spacing: 2, fullwidth: false, caseMode: "upper"}),

// ---- Aesthetic (18 new; 4 existing lead) ----
variantStyle("aesthetic-dot-join", "Aesthetic Dot Join", { joiner: "・"}),
variantStyle("aesthetic-middot-join", "Aesthetic Middot Join", { joiner: "·"}),
variantStyle("aesthetic-sparkle-join", "Aesthetic Sparkle Join", { joiner: "✧"}),
variantStyle("aesthetic-heart-join", "Aesthetic Heart Join", { joiner: "♡"}),
variantStyle("aesthetic-star-join", "Aesthetic Star Join", { joiner: "☆"}),
variantStyle("aesthetic-halfwidth-dot-join", "Aesthetic Halfwidth Dot", { joiner: "･"}),
variantStyle("aesthetic-hyphenation-join", "Aesthetic Fine Dot Join", { joiner: "‧"}),
variantStyle("aesthetic-wave-join", "Aesthetic Wave Join", { joiner: "〜"}),
variantStyle("aesthetic-lambda-xi", "Aesthetic Λ Ξ", {
transform: replaceStyle([["Ａ", "Λ"], ["ａ", "Λ"], ["Ｅ", "Ξ"], ["ｅ", "Ξ"]]),
}),
variantStyle("aesthetic-triangle", "Aesthetic ▲ ▼", {
transform: replaceStyle([["Ａ", "▲"], ["ａ", "▲"], ["Ｅ", "▼"], ["ｅ", "▼"]]),
}),
variantStyle("aesthetic-sigma-diamond", "Aesthetic Σ ♢", {
transform: replaceStyle([["Ａ", "Σ"], ["ａ", "Σ"], ["Ｅ", "♢"], ["ｅ", "♢"]]),
}),
variantStyle("aesthetic-greek-vowels", "Aesthetic Greek Vowels", {
transform: (input) =>
spacedWords(
input
.replace(/a/gi, "α")
.replace(/e/gi, "ε")
.replace(/o/gi, "ο"),
),
}),
variantStyle("aesthetic-script-stars", "Aesthetic Script Stars", {
transform: (input) => spacedWords(toScript(input)),
wrap: ["☆ ", " ☆"],
}),
variantStyle("aesthetic-smallcaps-hearts", "Aesthetic Small Caps Hearts", {
transform: (input) => spacedWords(toSmallText(input)),
wrap: ["♡ ", " ♡"],
}),
variantStyle("aesthetic-italic-sparkles", "Aesthetic Italic Sparkles", {
transform: (input) => spacedWords(toItalic(input)),
wrap: ["✧ ", " ✧"],
}),
variantStyle("aesthetic-bubble-flowers", "Aesthetic Bubble Flowers", {
transform: (input) => spacedWords(toBubble(input)),
wrap: ["✿ ", " ✿"],
}),
variantStyle("aesthetic-mono-neon", "Aesthetic Mono Neon", {
transform: (input) => `${spacedWords(toMonospace(input))}　ネオン`,
}),
variantStyle("aesthetic-fullwidth-bow", "Aesthetic Fullwidth Bow", {
spacing: 1,
wrap: ["🎀 ", " 🎀"],
}),

// ---- Japanese (22 new): real katakana words with meanings ----
...KATAKANA_WORDS.map((word) =>
variantStyle(`vapor-jp-${word.id}`, `Japanese ${word.meaning} ${word.katakana}`, {
spacing: 1,
wrap: ["", "\u3000\u3010" + word.katakana + "\u3011"],
}),
),
variantStyle("vapor-jp-neon-prefix", "Japanese Neon Prefix ネオン", {
spacing: 1,
wrap: ["\u3010\u30cd\u30aa\u30f3\u3011\u3000", ""],
}),
variantStyle("vapor-jp-dream-prefix", "Japanese Dream Prefix ドリーム", {
spacing: 1,
wrap: ["\u3010\u30c9\u30ea\u30fc\u30e0\u3011\u3000", ""],
}),
variantStyle("vapor-jp-midnight-prefix", "Japanese Midnight Prefix ミッドナイト", {
spacing: 1,
wrap: ["\u3010\u30df\u30c3\u30c9\u30ca\u30a4\u30c8\u3011\u3000", ""],
}),
variantStyle("vapor-jp-vaporwave-prefix", "Japanese Vaporwave Prefix ヴェイパーウェイヴ", {
spacing: 1,
wrap: ["\u3010\u30f4\u30a7\u30a4\u30d1\u30fc\u30a6\u30a7\u30a4\u30f4\u3011\u3000", ""],
}),

// ---- Decorated (22 new): symbol-wrapped vaporwave ----
...(
[
["vapor-palm", "Vaporwave Palm", "🌴 ", " 🌴"],
["vapor-sunset", "Vaporwave Sunset", "🌇 ", " 🌇"],
["vapor-dolphin", "Vaporwave Dolphin", "🐬 ", " 🐬"],
["vapor-flamingo", "Vaporwave Flamingo", "🦩 ", " 🦩"],
["vapor-cassette", "Vaporwave Cassette", "📼 ", " 📼"],
["vapor-tv", "Vaporwave TV", "📺 ", " 📺"],
["vapor-headphones", "Vaporwave Headphones", "🎧 ", " 🎧"],
["vapor-cd", "Vaporwave CD", "💿 ", " 💿"],
["vapor-phone", "Vaporwave Phone", "📞 ", " 📞"],
["vapor-bust", "Vaporwave Bust", "🗿 ", " 🗿"],
["vapor-column", "Vaporwave Column", "🏛️ ", " 🏛️"],
["vapor-fountain", "Vaporwave Fountain", "⛲ ", " ⛲"],
["vapor-wave-emoji", "Vaporwave Ocean Wave", "🌊 ", " 🌊"],
["vapor-sparkles", "Vaporwave Sparkles", "✨ ", " ✨"],
["vapor-hearts", "Vaporwave Hearts", "💖 ", " 💖"],
["vapor-stars-emoji", "Vaporwave Star Emoji", "⭐ ", " ⭐"],
["vapor-moon-emoji", "Vaporwave Moon Emoji", "🌙 ", " 🌙"],
["vapor-cherry", "Vaporwave Cherry Blossom", "🌸 ", " 🌸"],
["vapor-butterfly", "Vaporwave Butterfly", "🦋 ", " 🦋"],
["vapor-crystal", "Vaporwave Crystal Ball", "🔮 ", " 🔮"],
["vapor-joystick", "Vaporwave Joystick", "🕹️ ", " 🕹️"],
["vapor-roller", "Vaporwave Roller Skate", "🛼 ", " 🛼"],
] as const
).map(([id, name, pre, post]) =>
variantStyle(id, name, { spacing: 1, wrap: [pre ?? "", post ?? ""] }),
),

// ---- Framed (22 new): shade/bracket/divider frames ----
...(
[
["vapor-frame-shade", "Vaporwave Shade Frame", "░▒▓ ", " ▓▒░"],
["vapor-frame-shade-light", "Vaporwave Light Shade", "░ ", " ░"],
["vapor-frame-shade-dark", "Vaporwave Dark Shade", "▓ ", " ▓"],
["vapor-frame-jp", "Vaporwave Japanese Brackets", "【 ", " 】"],
["vapor-frame-corner", "Vaporwave Corner Brackets", "『 ", " 』"],
["vapor-frame-wave", "Vaporwave Wave Frame", "〜 ", " 〜"],
["vapor-frame-star", "Vaporwave Star Frame", "☆ ", " ☆"],
["vapor-frame-heart", "Vaporwave Heart Frame", "♡ ", " ♡"],
["vapor-frame-sparkle", "Vaporwave Sparkle Frame", "✧ ", " ✧"],
["vapor-frame-flower", "Vaporwave Flower Frame", "✿ ", " ✿"],
["vapor-frame-music", "Vaporwave Music Frame", "♪ ", " ♪"],
["vapor-frame-moon", "Vaporwave Moon Frame", "☾ ", " ☽"],
["vapor-frame-sun", "Vaporwave Sun Frame", "☀ ", " ☀"],
["vapor-frame-cloud", "Vaporwave Cloud Frame", "☁ ", " ☁"],
["vapor-frame-diamond", "Vaporwave Diamond Frame", "◇ ", " ◇"],
["vapor-frame-circle", "Vaporwave Circle Frame", "○ ", " ○"],
["vapor-frame-square", "Vaporwave Square Frame", "□ ", " □"],
["vapor-frame-triangle", "Vaporwave Triangle Frame", "△ ", " △"],
["vapor-frame-cross", "Vaporwave Cross Frame", "✞ ", " ✞"],
["vapor-frame-crown", "Vaporwave Crown Frame", "♛ ", " ♛"],
["vapor-frame-brackets-wide", "Vaporwave Wide Brackets", "〖 ", " 〗"],
["vapor-frame-divider", "Vaporwave Divider Frame", "─── ", " ───"],
] as const
).map(([id, name, pre, post]) =>
variantStyle(id, name, { spacing: 1, wrap: [pre ?? "", post ?? ""] }),
),
];
