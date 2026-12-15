import type { TextStyle} from "@/types/style";
import {
zalgoText,
type ZalgoApplyTo,
type ZalgoDistribution,
} from "@/lib/zalgo/zalgo";
import { spacedTransformed } from "@/lib/upsidedown/upsidedown";
import {
toBold,
toBoldFraktur,
toBoldSans,
toBoldScript,
toBubble,
toDoubleStruck,
toFraktur,
toFullwidth,
toMonospace,
toScript,
toSmallText,
} from "@/lib/unicode/transforms";

type StyleConfig = Omit<TextStyle, "example">;
type Base = (input: string) => string;

interface Variant {
above: number;
mid?: number;
below: number;
base?: Base;
distribution?: ZalgoDistribution;
applyTo?: ZalgoApplyTo;
wrap?: readonly [string, string];
spaced?: boolean;
}

let seedCounter = 1000;

function variantStyle(
id: string,
name: string,
variant: Variant,
): StyleConfig {
seedCounter += 37;
const seed = seedCounter;
const total = variant.above + (variant.mid?? 0) + variant.below;
return {
id,
name,
category: "glitch-zalgo",
categories: ["glitch-zalgo"],
keywords: ["zalgo", "glitch", "cursed", "creepy", name.toLowerCase()],
slug: "/zalgo-text-generator",
description: `${name} — ${total} combining marks per letter (above ${variant.above}, through ${variant.mid?? 0}, below ${variant.below}), deterministic seed ${seed}.`,
compatibilityNotes:
total <= 3
? "Light marks — most apps keep these; some strip combining marks or clip them in single-line fields."
: "Heavy combining marks may show boxes, get stripped by moderation bots, or clip in single-line fields. Test before saving.",
transform: (input: string) => {
if (!input.trim()) return "";
const based = variant.base? variant.base(input): input;
const zalgoed = zalgoText(based, {
above: variant.above,
mid: variant.mid?? 0,
below: variant.below,
seed,
distribution: variant.distribution,
applyTo: variant.applyTo,
});
const spaced = variant.spaced
? spacedTransformed(zalgoed)
: zalgoed;
return variant.wrap
? `${variant.wrap[0]}${spaced}${variant.wrap[1]}`
: spaced;
},
usesCombiningMarks: true,
};
}

const caps: Base = (i) => i.toUpperCase();
const lower: Base = (i) => i.toLowerCase();

/**
* 123 new zalgo/glitch variants. With the 9 existing registry styles
* (zalgo, zalgo-mild, zalgo-max, glitch-text, combining-marks,
* cyber-glitch, cursed-gothic, static-wave, phantom-glitch) the page
* lists 132 in 6 categories × 22. Registry grows 1193 → 1316.
*/
export const ZALGO_STYLES: readonly StyleConfig[] = [
// ---- Light (18 new + zalgo-mild/combining-marks/glitch-text/static-wave = 22) ----
variantStyle("zalgo-above-1", "Zalgo Above Only", { above: 1, below: 0}),
variantStyle("zalgo-below-1", "Zalgo Below Only", { above: 0, below: 1}),
variantStyle("zalgo-strike-1", "Glitch Strike", { above: 0, mid: 1, below: 0}),
variantStyle("zalgo-above-2", "Zalgo Above Double", { above: 2, below: 0}),
variantStyle("zalgo-below-2", "Zalgo Below Double", { above: 0, below: 2}),
variantStyle("zalgo-light-pair", "Zalgo Light Pair", { above: 1, below: 1}),
variantStyle("zalgo-light-trio", "Zalgo Light Trio", { above: 1, mid: 1, below: 1}),
variantStyle("zalgo-light-caps", "Zalgo Light Caps", { above: 1, below: 1, base: caps}),
variantStyle("zalgo-light-lower", "Zalgo Light Lower", { above: 1, below: 1, base: lower}),
variantStyle("zalgo-light-bold", "Glitch Light Bold", { above: 1, below: 1, base: toBoldSans}),
variantStyle("zalgo-light-fraktur", "Zalgo Light Fraktur", { above: 1, below: 1, base: toFraktur}),
variantStyle("zalgo-light-mono", "Glitch Light Mono", { above: 1, mid: 1, below: 0, base: toMonospace}),
variantStyle("zalgo-light-script", "Zalgo Light Script", { above: 2, below: 0, base: toScript}),
variantStyle("zalgo-light-spaced", "Zalgo Light Spaced", { above: 1, below: 1, spaced: true}),
variantStyle("zalgo-vowels", "Zalgo Vowels Only", { above: 2, below: 2, applyTo: "vowels"}),
variantStyle("zalgo-consonants", "Zalgo Consonants Only", { above: 2, below: 2, applyTo: "consonants"}),
variantStyle("zalgo-alternating", "Zalgo Alternating", { above: 3, below: 3, applyTo: "alternating"}),
variantStyle("zalgo-initials", "Zalgo Word Initials", { above: 4, mid: 1, below: 4, applyTo: "word-initials"}),

// ---- Heavy (20 new + zalgo/zalgo-max = 22) ----
variantStyle("zalgo-heavy-8", "Zalgo Heavy 8", { above: 4, below: 4}),
variantStyle("zalgo-heavy-12", "Zalgo Heavy 10", { above: 5, below: 5}),
variantStyle("zalgo-heavy-16", "Zalgo Heavy Deep", { above: 6, below: 4}),
variantStyle("zalgo-chaos-20", "Zalgo Chaos 10", { above: 5, mid: 1, below: 4}),
variantStyle("zalgo-void-30", "Zalgo Void 10", { above: 4, mid: 2, below: 4}),
variantStyle("zalgo-above-heavy", "Zalgo Sky Heavy", { above: 8, below: 2}),
variantStyle("zalgo-below-heavy", "Zalgo Abyss Heavy", { above: 2, below: 8}),
variantStyle("zalgo-mid-heavy", "Glitch Static Heavy", { above: 2, mid: 5, below: 3}),
variantStyle("zalgo-heavy-caps", "Zalgo Heavy Caps", { above: 5, mid: 1, below: 4, base: caps}),
variantStyle("zalgo-heavy-lower", "Zalgo Heavy Lower", { above: 4, mid: 1, below: 5, base: lower}),
variantStyle("zalgo-heavy-bold", "Glitch Heavy Bold", { above: 5, below: 5, base: toBoldSans}),
variantStyle("zalgo-heavy-serif", "Zalgo Heavy Serif", { above: 5, below: 5, base: toBold}),
variantStyle("zalgo-heavy-fraktur", "Zalgo Heavy Fraktur", { above: 5, below: 5, base: toBoldFraktur}),
variantStyle("zalgo-heavy-mono", "Glitch Heavy Mono", { above: 3, mid: 3, below: 4, base: toMonospace}),
variantStyle("zalgo-heavy-script", "Zalgo Heavy Script", { above: 6, below: 4, base: toBoldScript}),
variantStyle("zalgo-heavy-spaced", "Zalgo Heavy Spaced", { above: 5, below: 5, spaced: true}),
variantStyle("zalgo-heavy-vowels", "Zalgo Heavy Vowels", { above: 5, below: 5, applyTo: "vowels"}),
variantStyle("zalgo-heavy-alternating", "Zalgo Heavy Alternating", { above: 5, below: 5, applyTo: "alternating"}),
variantStyle("zalgo-drip", "Zalgo Drip", { above: 1, mid: 1, below: 8}),
variantStyle("zalgo-rise", "Zalgo Rise", { above: 8, mid: 1, below: 1}),

// ---- Creeping (22 new): intensity grows/shrinks across the text ----
variantStyle("zalgo-creep-up", "Creeping Zalgo", { above: 5, below: 5, distribution: "creep-up"}),
variantStyle("zalgo-creep-down", "Fading Zalgo", { above: 5, below: 5, distribution: "creep-down"}),
variantStyle("zalgo-creep-wave", "Zalgo Wave", { above: 4, mid: 1, below: 4, distribution: "wave"}),
variantStyle("zalgo-creep-center", "Zalgo Center Burst", { above: 5, below: 5, distribution: "center"}),
variantStyle("zalgo-creep-edges", "Zalgo Edge Burst", { above: 5, below: 5, distribution: "edges"}),
variantStyle("zalgo-creep-light-up", "Creeping Light", { above: 3, below: 3, distribution: "creep-up"}),
variantStyle("zalgo-creep-light-down", "Fading Light", { above: 3, below: 3, distribution: "creep-down"}),
variantStyle("zalgo-creep-caps", "Creeping Caps", { above: 5, below: 5, base: caps, distribution: "creep-up"}),
variantStyle("zalgo-creep-lower", "Creeping Lower", { above: 5, below: 5, base: lower, distribution: "creep-up"}),
variantStyle("zalgo-creep-bold", "Creeping Bold Glitch", { above: 4, mid: 1, below: 4, base: toBoldSans, distribution: "creep-up"}),
variantStyle("zalgo-creep-fraktur", "Creeping Fraktur", { above: 5, below: 5, base: toFraktur, distribution: "creep-up"}),
variantStyle("zalgo-creep-mono", "Creeping Terminal", { above: 4, mid: 2, below: 4, base: toMonospace, distribution: "creep-up"}),
variantStyle("zalgo-creep-script", "Creeping Script", { above: 5, below: 4, base: toScript, distribution: "creep-up"}),
variantStyle("zalgo-creep-above", "Creeping Sky", { above: 9, below: 1, distribution: "creep-up"}),
variantStyle("zalgo-creep-below", "Creeping Abyss", { above: 1, below: 9, distribution: "creep-up"}),
variantStyle("zalgo-creep-wave-bold", "Glitch Wave Bold", { above: 4, mid: 2, below: 4, base: toBoldSans, distribution: "wave"}),
variantStyle("zalgo-creep-center-caps", "Center Burst Caps", { above: 5, below: 5, base: caps, distribution: "center"}),
variantStyle("zalgo-creep-edges-lower", "Edge Burst Lower", { above: 5, below: 5, base: lower, distribution: "edges"}),
variantStyle("zalgo-creep-spaced", "Creeping Spaced", { above: 5, below: 5, spaced: true, distribution: "creep-up"}),
variantStyle("zalgo-creep-vowels", "Creeping Vowels", { above: 5, below: 5, applyTo: "vowels", distribution: "creep-up"}),
variantStyle("zalgo-creep-chaos", "Creeping Chaos", { above: 4, mid: 2, below: 4, distribution: "creep-up"}),
variantStyle("zalgo-creep-void-wave", "Void Wave", { above: 4, mid: 2, below: 4, distribution: "wave"}),

// ---- Cursed (19 new + cursed-gothic/cyber-glitch/phantom-glitch = 22) ----
variantStyle("cursed-bold-fraktur", "Cursed Bold Fraktur", { above: 3, below: 3, base: toBoldFraktur}),
variantStyle("cursed-script", "Cursed Script", { above: 3, below: 2, base: toBoldScript}),
variantStyle("cursed-mono", "Cursed Terminal", { above: 2, mid: 2, below: 2, base: toMonospace}),
variantStyle("cursed-double-struck", "Cursed Double Struck", { above: 3, below: 3, base: toDoubleStruck}),
variantStyle("cursed-fullwidth", "Cursed Fullwidth", { above: 3, below: 3, base: toFullwidth}),
variantStyle("cursed-bubble", "Cursed Bubble", { above: 2, below: 2, base: toBubble}),
variantStyle("cursed-small", "Cursed Small Caps", { above: 2, below: 2, base: toSmallText}),
variantStyle("cursed-caps", "Cursed Caps", { above: 4, mid: 1, below: 4, base: caps}),
variantStyle("cursed-lower", "Cursed Lower", { above: 4, mid: 1, below: 4, base: lower}),
variantStyle("cursed-bold", "Cursed Bold", { above: 4, below: 4, base: toBold}),
variantStyle("cursed-bold-sans", "Cursed Bold Sans", { above: 4, mid: 1, below: 3, base: toBoldSans}),
variantStyle("cursed-spaced", "Cursed Spaced", { above: 3, below: 3, spaced: true}),
variantStyle("cursed-vowels", "Cursed Vowels", { above: 5, below: 5, applyTo: "vowels"}),
variantStyle("cursed-alternating", "Cursed Alternating", { above: 5, below: 5, applyTo: "alternating"}),
variantStyle("cursed-initials", "Cursed Initials", { above: 4, mid: 1, below: 4, applyTo: "word-initials"}),
variantStyle("cursed-drip-fraktur", "Cursed Drip Fraktur", { above: 1, below: 9, base: toFraktur}),
variantStyle("cursed-rise-script", "Cursed Rise Script", { above: 9, below: 1, base: toScript}),
variantStyle("cursed-static-mono", "Cursed Static Mono", { above: 1, mid: 5, below: 1, base: toMonospace}),
variantStyle("cursed-void-fraktur", "Cursed Void Fraktur", { above: 4, mid: 2, below: 4, base: toBoldFraktur}),

// ---- Decorated (22 new): symbol-wrapped zalgo ----
variantStyle("zalgo-skull", "Zalgo Skull", { above: 3, below: 3, wrap: ["💀 ", " 💀"]}),
variantStyle("zalgo-fire", "Zalgo Fire", { above: 3, below: 3, wrap: ["🔥 ", " 🔥"]}),
variantStyle("zalgo-cross", "Zalgo Cross", { above: 3, below: 3, wrap: ["✞ ", " ✞"]}),
variantStyle("zalgo-pentagram", "Zalgo Pentagram", { above: 3, below: 3, wrap: ["⛧ ", " ⛧"]}),
variantStyle("zalgo-moon", "Zalgo Moon", { above: 2, below: 2, wrap: ["☾ ", " ☽"]}),
variantStyle("zalgo-star", "Zalgo Star", { above: 2, below: 2, wrap: ["★ ", " ★"]}),
variantStyle("zalgo-heart", "Zalgo Heart", { above: 2, below: 2, wrap: ["♥ ", " ♥"]}),
variantStyle("zalgo-crown", "Zalgo Crown", { above: 3, below: 3, wrap: ["♛ ", " ♛"]}),
variantStyle("zalgo-lightning", "Glitch Lightning", { above: 2, mid: 1, below: 2, wrap: ["⚡ ", " ⚡"]}),
variantStyle("zalgo-sword", "Zalgo Sword", { above: 3, below: 3, wrap: ["⚔ ", " ⚔"]}),
variantStyle("zalgo-bat", "Zalgo Bat", { above: 3, below: 3, wrap: ["🦇 ", " 🦇"]}),
variantStyle("zalgo-ghost", "Zalgo Ghost", { above: 2, below: 3, wrap: ["👻 ", " 👻"]}),
variantStyle("zalgo-eye", "Zalgo Eye", { above: 3, below: 2, wrap: ["👁 ", " 👁"]}),
variantStyle("zalgo-diamond", "Zalgo Diamond", { above: 2, below: 2, wrap: ["◆ ", " ◆"]}),
variantStyle("zalgo-sparkle", "Zalgo Sparkle", { above: 2, below: 2, wrap: ["✧ ", " ✧"]}),
variantStyle("zalgo-flower", "Zalgo Dead Flower", { above: 2, below: 3, wrap: ["🥀 ", " 🥀"]}),
variantStyle("zalgo-music", "Zalgo Broken Music", { above: 2, mid: 1, below: 2, wrap: ["♪ ", " ♪"]}),
variantStyle("zalgo-snow", "Zalgo Frozen", { above: 3, below: 2, wrap: ["❄ ", " ❄"]}),
variantStyle("zalgo-chain", "Zalgo Chain", { above: 3, below: 3, wrap: ["⛓ ", " ⛓"]}),
variantStyle("zalgo-coffin", "Zalgo Coffin", { above: 3, below: 3, wrap: ["⚰ ", " ⚰"]}),
variantStyle("zalgo-warning", "Glitch Warning", { above: 2, mid: 1, below: 2, wrap: ["⚠ ", " ⚠"]}),
variantStyle("zalgo-radioactive", "Zalgo Radioactive", { above: 3, below: 3, wrap: ["☢ ", " ☢"]}),

// ---- Framed (22 new): bracket/frame-wrapped zalgo ----
variantStyle("zalgo-wing-frame", "Zalgo Wing Frame", { above: 3, below: 3, wrap: ["꧁ ", " ꧂"]}),
variantStyle("zalgo-warrior-frame", "Zalgo Warrior Frame", { above: 3, below: 3, wrap: ["꧁☬ ", " ☬꧂"]}),
variantStyle("zalgo-brackets", "Zalgo Brackets", { above: 3, below: 3, wrap: ["『", "』"]}),
variantStyle("zalgo-square-brackets", "Zalgo Square Brackets", { above: 3, below: 3, wrap: ["\u3010", "\u3011"]}),
variantStyle("zalgo-quote-frame", "Zalgo Quote Frame", { above: 2, below: 2, wrap: ["❝ ", " ❞"]}),
variantStyle("zalgo-soft-frame", "Zalgo Soft Frame", { above: 2, below: 2, wrap: ["⊱ ", " ⊰"]}),
variantStyle("zalgo-royal-frame", "Zalgo Royal Frame", { above: 3, below: 3, wrap: ["꧁༒ ", " ༒꧂"]}),
variantStyle("zalgo-crown-frame", "Zalgo Crown Frame", { above: 3, below: 3, wrap: ["👑 ", " 👑"]}),
variantStyle("zalgo-angle-frame", "Zalgo Angle Frame", { above: 2, below: 2, wrap: ["« ", " »"]}),
variantStyle("zalgo-paren-frame", "Zalgo Paren Frame", { above: 2, below: 2, wrap: ["( ", ")"]}),
variantStyle("zalgo-curly-frame", "Zalgo Curly Frame", { above: 2, below: 2, wrap: ["{ ", "}"]}),
variantStyle("zalgo-pipe-frame", "Glitch Pipe Frame", { above: 2, mid: 1, below: 2, wrap: ["| ", " |"]}),
variantStyle("zalgo-slash-frame", "Glitch Slash Frame", { above: 2, mid: 1, below: 2, wrap: ["// ", " //"]}),
variantStyle("zalgo-arrow-frame", "Zalgo Arrow Frame", { above: 3, below: 3, wrap: ["➤ ", " ➤"]}),
variantStyle("zalgo-wave-frame", "Zalgo Wave Frame", { above: 2, below: 2, wrap: ["〰 ", " 〰"]}),
variantStyle("zalgo-dot-frame", "Zalgo Dot Frame", { above: 2, below: 2, wrap: ["• ", " •"]}),
variantStyle("zalgo-tilde-frame", "Zalgo Tilde Frame", { above: 2, below: 2, wrap: ["~ ", " ~"]}),
variantStyle("zalgo-signature-frame", "Zalgo Signature Line", { above: 2, below: 2, wrap: ["— ", " —"]}),
variantStyle("zalgo-glitch-tag", "Glitch Tag Frame", { above: 2, mid: 2, below: 2, wrap: ["<", ">"]}),
variantStyle("zalgo-error-frame", "Glitch Error Frame", { above: 3, mid: 1, below: 3, wrap: ["[ERROR: ", "]"]}),
variantStyle("zalgo-void-frame", "Zalgo Void Frame", { above: 4, mid: 1, below: 4, wrap: ["꧁༒☬ ", " ☬༒꧂"]}),
variantStyle("zalgo-chaos-frame", "Zalgo Chaos Frame", { above: 4, mid: 2, below: 4, wrap: ["『", "』"]}),
];
