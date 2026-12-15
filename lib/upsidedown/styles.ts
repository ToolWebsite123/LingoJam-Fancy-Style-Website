import type { TextStyle} from "@/types/style";
import {
addCombiningMark,
alternatingLetters,
alternatingWords,
transformSubset,
backwardsEachWord,
backwardsText,
backwardsWordOrder,
flipEachWord,
flipInPlace,
flipText,
joinTransformed,
mirrorEachWord,
mirrorInPlace,
mirrorText,
spacedTransformed,
} from "@/lib/upsidedown/upsidedown";

type StyleConfig = Omit<TextStyle, "example">;

const wrap = (prefix: string, suffix: string) => (input: string) =>
input.trim()? `${prefix}${flipText(input, "closest")}${suffix}`: "";
const wrapSafe = (prefix: string, suffix: string) => (input: string) =>
input.trim()? `${prefix}${flipText(input, "safe")}${suffix}`: "";

function flipStyle(
id: string,
name: string,
transform: (input: string) => string,
opts: { risky?: boolean; combining?: boolean; note?: string} = {},
): StyleConfig {
return {
id,
name,
category: opts.risky || opts.combining? "glitch-zalgo": "aesthetic",
categories: ["glitch-zalgo"],
keywords: ["upside down", "flip", "inverted", name.toLowerCase()],
slug: "/upside-down-text",
description: `${name} — upside-down Unicode text you can copy and paste anywhere.`,
compatibilityNotes:
opts.note??
(opts.risky
? "Closest-match glyphs (ꞁ ↊ ↋ ᵷ) may show boxes on some phones — Safe only styles render wider."
: "Safe character set: widely-supported inverted glyphs; H I N O S X Z and l o s x z stay unchanged because they already look flipped."),
transform,
usesCombiningMarks: opts.combining || undefined,
};
}

const R = { risky: true} as const;

/** 129 new flip styles; with existing upside-down/mirror-text/reversed-text
* the page lists 132. Registry grows 1064 → 1193. */
export const UPSIDE_DOWN_STYLES: readonly StyleConfig[] = [
// ---- True Flip (21 new + existing upside-down = 22) ----
flipStyle("flip-safe", "Upside Down Safe", (i) => flipText(i, "safe")),
flipStyle("flip-in-place", "Flipped Letters", (i) => flipInPlace(i, "closest"), R),
flipStyle("flip-in-place-safe", "Flipped Letters Safe", (i) => flipInPlace(i, "safe")),
flipStyle("flip-each-word", "Flip Each Word", (i) => flipEachWord(i, "closest"), R),
flipStyle("flip-each-word-safe", "Flip Each Word Safe", (i) => flipEachWord(i, "safe")),
flipStyle("flip-caps", "Flip Caps", (i) => flipText(i.toUpperCase(), "closest"), R),
flipStyle("flip-caps-safe", "Flip Caps Safe", (i) => flipText(i.toUpperCase(), "safe")),
flipStyle("flip-lower", "Flip Lowercase", (i) => flipText(i.toLowerCase(), "closest"), R),
flipStyle("flip-lower-safe", "Flip Lowercase Safe", (i) => flipText(i.toLowerCase(), "safe")),
flipStyle("flip-spaced", "Flip Spaced", (i) => spacedTransformed(flipText(i, "closest")), R),
flipStyle("flip-spaced-safe", "Flip Spaced Safe", (i) => spacedTransformed(flipText(i, "safe"))),
flipStyle("flip-wide-spaced", "Flip Wide Spaced", (i) => spacedTransformed(flipText(i, "closest"), true), R),
flipStyle("flip-alternating-words", "Flip Alternating Letters", (i) => alternatingLetters(i, (c) => flipInPlace(c, "closest")), R),
flipStyle("flip-first-word", "Flip Vowels Only", (i) => transformSubset(i, "vowels", (c) => flipInPlace(c, "closest")), R),
flipStyle("flip-last-word", "Flip Consonants Only", (i) => transformSubset(i, "consonants", (c) => flipInPlace(c, "closest")), R),
flipStyle("flip-dot-join", "Flip Dot Join", (i) => joinTransformed(flipText(i, "closest"), "·"), R),
flipStyle("flip-dash-join", "Flip Dash Join", (i) => joinTransformed(flipText(i, "closest"), "-"), R),
flipStyle("flip-slash-join", "Flip Slash Join", (i) => joinTransformed(flipText(i, "closest"), "/"), R),
flipStyle("flip-star-join", "Flip Star Join", (i) => joinTransformed(flipText(i, "closest"), "★"), R),
flipStyle("flip-heart-join", "Flip Heart Join", (i) => joinTransformed(flipText(i, "closest"), "♡"), R),
flipStyle("flip-line-order", "Flip Lines Reversed", (i) =>
    i.trim() ? i.split("\n").reverse().map((line) => flipText(line, "safe")).join("\n") + (i.includes("\n") ? "" : " \u2935") : ""),

// ---- Mirror (21 new + existing mirror-text = 22) ----
flipStyle("mirror-in-place", "Mirror Letters", mirrorInPlace, R),
flipStyle("mirror-each-word", "Mirror Each Word", mirrorEachWord, R),
flipStyle("mirror-caps", "Mirror Caps", (i) => mirrorText(i.toUpperCase()), R),
flipStyle("mirror-lower", "Mirror Lowercase", (i) => mirrorText(i.toLowerCase()), R),
flipStyle("mirror-spaced", "Mirror Spaced", (i) => spacedTransformed(mirrorText(i)), R),
flipStyle("mirror-wide-spaced", "Mirror Wide Spaced", (i) => spacedTransformed(mirrorText(i), true), R),
flipStyle("mirror-alternating-words", "Mirror Alternating Letters", (i) => alternatingLetters(i, mirrorInPlace), R),
flipStyle("mirror-first-word", "Mirror Vowels Only", (i) => transformSubset(i, "vowels", mirrorInPlace), R),
flipStyle("mirror-last-word", "Mirror Consonants Only", (i) => transformSubset(i, "consonants", mirrorInPlace), R),
flipStyle("mirror-dot-join", "Mirror Dot Join", (i) => joinTransformed(mirrorText(i), "·"), R),
flipStyle("mirror-dash-join", "Mirror Dash Join", (i) => joinTransformed(mirrorText(i), "-"), R),
flipStyle("mirror-slash-join", "Mirror Slash Join", (i) => joinTransformed(mirrorText(i), "/"), R),
flipStyle("mirror-star-join", "Mirror Star Join", (i) => joinTransformed(mirrorText(i), "★"), R),
flipStyle("mirror-heart-join", "Mirror Heart Join", (i) => joinTransformed(mirrorText(i), "♡"), R),
flipStyle("mirror-flip-mix", "Mirror Flip Mix", (i) =>
alternatingWords(i, (w) => mirrorText(w)) === i? i: i.split(/(\s+)/).map((p, idx) =>
/^\s+$/.test(p) ||!p? p: idx % 4 === 0? mirrorText(p): flipText(p, "safe")).join(""), R),
flipStyle("mirror-brackets", "Mirror Brackets", (i) => (i.trim()? `\u3010${mirrorText(i)}\u3011`: ""), R),
flipStyle("mirror-stars", "Mirror Stars", (i) => (i.trim()? `★ ${mirrorText(i)} ★`: ""), R),
flipStyle("mirror-hearts", "Mirror Hearts", (i) => (i.trim()? `♡ ${mirrorText(i)} ♡`: ""), R),
flipStyle("mirror-wings", "Mirror Wings", (i) => (i.trim()? `꧁ ${mirrorText(i)} ꧂`: ""), R),
flipStyle("mirror-underline", "Mirror Underline", (i) =>
addCombiningMark(mirrorText(i), "\u0332"), { combining: true}),
flipStyle("mirror-strike", "Mirror Strike", (i) =>
addCombiningMark(mirrorText(i), "\u0336"), { combining: true}),

// ---- Backwards (21 new + existing reversed-text = 22) ----
flipStyle("backwards-each-word", "Backwards Each Word", backwardsEachWord, {
note: "Plain reversed letters — renders everywhere, no special glyphs.",
}),
flipStyle("backwards-word-order", "Backwards Word Order", backwardsWordOrder, {
note: "Plain words in reverse order — renders everywhere.",
}),
flipStyle("backwards-caps", "Backwards Caps", (i) => backwardsText(i.toUpperCase()), {
note: "Plain reversed capitals — renders everywhere.",
}),
flipStyle("backwards-lower", "Backwards Lowercase", (i) => backwardsText(i.toLowerCase()), {
note: "Plain reversed lowercase — renders everywhere.",
}),
flipStyle("backwards-spaced", "Backwards Spaced", (i) => spacedTransformed(backwardsText(i)), {
note: "Plain reversed letters, spaced — renders everywhere.",
}),
flipStyle("backwards-wide-spaced", "Backwards Wide Spaced", (i) =>
spacedTransformed(backwardsText(i), true)),
flipStyle("backwards-alternating-words", "Backwards Alternating Letters", (i) => alternatingLetters(backwardsText(i), (c) => c.toUpperCase())),
flipStyle("backwards-first-word", "Backwards Vowels Caps", (i) => transformSubset(backwardsText(i), "vowels", (c) => c.toUpperCase())),
flipStyle("backwards-last-word", "Backwards Consonants Caps", (i) => transformSubset(backwardsText(i), "consonants", (c) => c.toUpperCase())),
flipStyle("backwards-dot-join", "Backwards Dot Join", (i) =>
joinTransformed(backwardsText(i), "·")),
flipStyle("backwards-dash-join", "Backwards Dash Join", (i) =>
joinTransformed(backwardsText(i), "-")),
flipStyle("backwards-slash-join", "Backwards Slash Join", (i) =>
joinTransformed(backwardsText(i), "/")),
flipStyle("backwards-star-join", "Backwards Star Join", (i) =>
joinTransformed(backwardsText(i), "★")),
flipStyle("backwards-heart-join", "Backwards Heart Join", (i) =>
joinTransformed(backwardsText(i), "♡")),
flipStyle("backwards-brackets", "Backwards Brackets", (i) =>
i.trim()? `\u3010${backwardsText(i)}\u3011`: ""),
flipStyle("backwards-stars", "Backwards Stars", (i) =>
i.trim()? `★ ${backwardsText(i)} ★`: ""),
flipStyle("backwards-hearts", "Backwards Hearts", (i) =>
i.trim()? `♡ ${backwardsText(i)} ♡`: ""),
flipStyle("backwards-wings", "Backwards Wings", (i) =>
i.trim()? `꧁ ${backwardsText(i)} ꧂`: "", R),
flipStyle("backwards-underline", "Backwards Underline", (i) =>
addCombiningMark(backwardsText(i), "\u0332"), { combining: true}),
flipStyle("backwards-strike", "Backwards Strike", (i) =>
addCombiningMark(backwardsText(i), "\u0336"), { combining: true}),
flipStyle("backwards-flip-mix", "Backwards Flip Mix", (i) =>
i.split(/(\s+)/).map((p, idx) =>
/^\s+$/.test(p) ||!p? p: idx % 4 === 0? backwardsText(p): flipText(p, "safe")).join("")),

// ---- Decorated flip (22) ----
flipStyle("flip-sparkles", "Flip Sparkles", wrap("✨ ", " ✨"), R),
flipStyle("flip-hearts", "Flip Hearts", wrap("♡ ", " ♡"), R),
flipStyle("flip-stars", "Flip Stars", wrap("★ ", " ★"), R),
flipStyle("flip-crown", "Flip Crown", wrap("♛ ", " ♛"), R),
flipStyle("flip-moon", "Flip Moon", wrap("☾ ", " ☽"), R),
flipStyle("flip-flower", "Flip Flower", wrap("✿ ", " ✿"), R),
flipStyle("flip-butterfly", "Flip Butterfly", wrap("˚ʚ ", " ɞ˚"), R),
flipStyle("flip-soft-heart", "Flip Soft Heart", wrap("♡₊˚ ", " ˚₊♡"), R),
flipStyle("flip-double-heart", "Flip Double Heart", wrap("♥♥ ", " ♥♥"), R),
flipStyle("flip-star-wave", "Flip Star Wave", wrap("★彡 ", " 彡★"), R),
flipStyle("flip-sparkle", "Flip Sparkle", wrap("✧ ", " ✧"), R),
flipStyle("flip-blossom", "Flip Blossom", wrap("❀ ", " ❀"), R),
flipStyle("flip-leaf", "Flip Leaf", wrap("❧ ", " ❧"), R),
flipStyle("flip-king", "Flip King", wrap("♔ ", " ♔"), R),
flipStyle("flip-queen", "Flip Queen", wrap("♕ ", " ♕"), R),
flipStyle("flip-diamond", "Flip Diamond", wrap("◆ ", " ◆"), R),
flipStyle("flip-music", "Flip Music", wrap("♪ ", " ♪"), R),
flipStyle("flip-snow", "Flip Snow", wrap("❄ ", " ❄"), R),
flipStyle("flip-fire", "Flip Fire", wrap("🔥 ", " 🔥"), R),
flipStyle("flip-skull", "Flip Skull", wrap("💀 ", " 💀"), R),
flipStyle("flip-bow", "Flip Bow", wrap("୨୧ ", " ୨୧"), R),
flipStyle("flip-safe-hearts", "Flip Safe Hearts", wrapSafe("♡ ", " ♡")),

// ---- Framed flip (22) ----
flipStyle("flip-wing-frame", "Flip Wing Frame", wrap("꧁ ", " ꧂"), R),
flipStyle("flip-warrior-frame", "Flip Warrior Frame", wrap("꧁☬ ", " ☬꧂"), R),
flipStyle("flip-brackets", "Flip Brackets", wrap("『", "』"), R),
flipStyle("flip-square-brackets", "Flip Square Brackets", wrap("\u3010", "\u3011"), R),
flipStyle("flip-quote-frame", "Flip Quote Frame", wrap("❝ ", " ❞"), R),
flipStyle("flip-soft-frame", "Flip Soft Frame", wrap("⊱ ", " ⊰"), R),
flipStyle("flip-signature-line", "Flip Signature Line", wrap("— ", " —"), R),
flipStyle("flip-royal-frame", "Flip Royal Frame", wrap("꧁༒ ", " ༒꧂"), R),
flipStyle("flip-crown-frame", "Flip Crown Frame", wrap("👑 ", " 👑"), R),
flipStyle("flip-angle-frame", "Flip Angle Frame", wrap("« ", " »"), R),
flipStyle("flip-paren-frame", "Flip Paren Frame", wrap("( ", ")"), R),
flipStyle("flip-curly-frame", "Flip Curly Frame", wrap("{ ", "}"), R),
flipStyle("flip-pipe-frame", "Flip Pipe Frame", wrap("| ", " |"), R),
flipStyle("flip-slash-frame", "Flip Slash Frame", wrap("// ", " //"), R),
flipStyle("flip-arrow-frame", "Flip Arrow Frame", wrap("➤ ", " ➤"), R),
flipStyle("flip-cross-frame", "Flip Cross Frame", wrap("✞ ", " ✞"), R),
flipStyle("flip-sword-frame", "Flip Sword Frame", wrap("⚔ ", " ⚔"), R),
flipStyle("flip-lightning-frame", "Flip Lightning Frame", wrap("⚡ ", " ⚡"), R),
flipStyle("flip-wave-frame", "Flip Wave Frame", wrap("〰 ", " 〰"), R),
flipStyle("flip-dot-frame", "Flip Dot Frame", wrap("• ", " •"), R),
flipStyle("flip-tilde-frame", "Flip Tilde Frame", wrap("~ ", " ~"), R),
flipStyle("flip-safe-brackets", "Flip Safe Brackets", wrapSafe("『", "』")),

// ---- Fancy flip: combining marks on flipped glyphs (22) ----
flipStyle("flip-underline", "Flip Underline", (i) =>
addCombiningMark(flipText(i, "closest"), "\u0332"), { combining: true}),
flipStyle("flip-double-underline", "Flip Double Underline", (i) =>
addCombiningMark(flipText(i, "closest"), "\u0333"), { combining: true}),
flipStyle("flip-strike", "Flip Strike", (i) =>
addCombiningMark(flipText(i, "closest"), "\u0336"), { combining: true}),
flipStyle("flip-wavy", "Flip Wavy", (i) =>
addCombiningMark(flipText(i, "closest"), "\u0334"), { combining: true}),
flipStyle("flip-dotted", "Flip Dotted", (i) =>
addCombiningMark(flipText(i, "closest"), "\u0323"), { combining: true}),
flipStyle("flip-overline", "Flip Overline", (i) =>
addCombiningMark(flipText(i, "closest"), "\u0305"), { combining: true}),
flipStyle("flip-slash-through", "Flip Slash Through", (i) =>
addCombiningMark(flipText(i, "closest"), "\u0338"), { combining: true}),
flipStyle("flip-seagull", "Flip Seagull", (i) =>
addCombiningMark(flipText(i, "closest"), "\u033c"), { combining: true}),
flipStyle("flip-safe-underline", "Flip Safe Underline", (i) =>
addCombiningMark(flipText(i, "safe"), "\u0332"), { combining: true}),
flipStyle("flip-safe-strike", "Flip Safe Strike", (i) =>
addCombiningMark(flipText(i, "safe"), "\u0336"), { combining: true}),
flipStyle("flip-safe-wavy", "Flip Safe Wavy", (i) =>
addCombiningMark(flipText(i, "safe"), "\u0334"), { combining: true}),
flipStyle("flip-safe-dotted", "Flip Safe Dotted", (i) =>
addCombiningMark(flipText(i, "safe"), "\u0323"), { combining: true}),
flipStyle("flip-spaced-underline", "Flip Spaced Underline", (i) =>
spacedTransformed(addCombiningMark(flipText(i, "closest"), "\u0332")), { combining: true}),
flipStyle("flip-spaced-strike", "Flip Spaced Strike", (i) =>
spacedTransformed(addCombiningMark(flipText(i, "closest"), "\u0336")), { combining: true}),
flipStyle("flip-caps-underline", "Flip Caps Underline", (i) =>
addCombiningMark(flipText(i.toUpperCase(), "closest"), "\u0332"), { combining: true}),
flipStyle("flip-caps-strike", "Flip Caps Strike", (i) =>
addCombiningMark(flipText(i.toUpperCase(), "closest"), "\u0336"), { combining: true}),
flipStyle("flip-lower-underline", "Flip Lower Underline", (i) =>
addCombiningMark(flipText(i.toLowerCase(), "closest"), "\u0332"), { combining: true}),
flipStyle("flip-lower-wavy", "Flip Lower Wavy", (i) =>
addCombiningMark(flipText(i.toLowerCase(), "closest"), "\u0334"), { combining: true}),
flipStyle("flip-each-word-underline", "Flip Each Word Underline", (i) =>
addCombiningMark(flipEachWord(i, "closest"), "\u0332"), { combining: true}),
flipStyle("flip-in-place-underline", "Flipped Letters Underline", (i) =>
addCombiningMark(flipInPlace(i, "closest"), "\u0332"), { combining: true}),
flipStyle("flip-boxed", "Flip Boxed", (i) =>
addCombiningMark(flipText(i, "closest"), "\u20de"), { combining: true}),
flipStyle("flip-circled-mark", "Flip Circled Mark", (i) =>
addCombiningMark(flipText(i, "closest"), "\u20dd"), { combining: true}),
];
