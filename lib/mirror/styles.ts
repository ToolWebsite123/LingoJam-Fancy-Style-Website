import type { TextStyle } from "@/types/style";
import { splitGraphemes } from "@/lib/unicode/limits";
import {
  backwardsText,
  backwardsWordOrder,
  linesOf,
  mirrorText,
  sentencesOf,
  wordsOf,
} from "@/lib/mirror/mirror";
import {
  alternatingWords,
  firstWordTransformed,
  lastWordTransformed,
} from "@/lib/upsidedown/upsidedown";

type StyleConfig = Omit<TextStyle, "example">;

function mirrorStyle(
  id: string,
  name: string,
  transform: (input: string) => string,
  opts: { risky?: boolean; note?: string } = {},
): StyleConfig {
  return {
    id,
    name,
    category: opts.risky ? "glitch-zalgo" : "aesthetic",
    categories: ["glitch-zalgo"],
    keywords: ["mirror", "reverse", "backwards", "reflected", name.toLowerCase()],
    slug: "/mirror-text-generator",
    description: `${name} — mirror and reverse text you can copy and paste anywhere.`,
    compatibilityNotes:
      opts.note ??
      "Plain reversed text renders everywhere; mirror glyphs are Unicode lookalikes and digits 0 4 6 7 8 9 stay plain (no honest mirror glyph).",
    transform: (input: string) => (input.trim() ? transform(input) : ""),
    supportsNonLatinDecoration: true,
  };
}

const R = { risky: true } as const;
const title = (s: string) =>
  s.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
const joinWords = (input: string, sep: string, reverse = true) => {
  const w = wordsOf(input);
  return (reverse ? [...w].reverse() : w).join(sep);
};
const numbered = (items: string[], fmt: (n: number) => string) =>
  items.map((item, i) => `${fmt(i + 1)}${item}`).join("\n");
const wrapMirror = (a: string, b: string) => (i: string) => `${a}${mirrorText(i)}${b}`;
const wrapBack = (a: string, b: string) => (i: string) => `${a}${backwardsText(i)}${b}`;

/**
 * 88 new styles: Word / Line / Sentence / Decorated × 22.
 * Mirror (22) and Backwards (22) already exist from the Upside Down
 * page and lead those categories in groups.ts. Registry 1417 → 1505.
 * Line/Sentence styles carry visible format markers so even a
 * single-line input produces a distinct, honest output.
 */
export const MIRROR_STYLES: readonly StyleConfig[] = [
  // ---- Word (22) ----
  mirrorStyle("backwards-words-numbered", "Words Numbered Reversed", (i) =>
    wordsOf(i).reverse().map((w, n) => `${n + 1}. ${w}`).join(" ")),
  mirrorStyle("backwards-words-bulleted", "Words Bulleted Reversed", (i) =>
    joinWords(i, " • ")),
  mirrorStyle("backwards-words-comma", "Words Comma Reversed", (i) =>
    joinWords(i, ", ")),
  mirrorStyle("backwards-words-pipe", "Words Pipe Reversed", (i) =>
    joinWords(i, " | ")),
  mirrorStyle("backwards-words-slash", "Words Slash Reversed", (i) =>
    joinWords(i, " / ")),
  mirrorStyle("backwards-words-arrow", "Words Arrow Reversed", (i) =>
    joinWords(i, " → ")),
  mirrorStyle("backwards-words-dot", "Words Dot Reversed", (i) =>
    joinWords(i, " · ")),
  mirrorStyle("backwards-words-dash", "Words Dash Reversed", (i) =>
    joinWords(i, " - ")),
  mirrorStyle("backwards-words-caps", "Word Order Caps", (i) =>
    backwardsWordOrder(i.toUpperCase())),
  mirrorStyle("backwards-words-lower", "Word Order Lowercase", (i) =>
    backwardsWordOrder(i.toLowerCase())),
  mirrorStyle("backwards-words-title", "Word Order Title", (i) =>
    `✎ ${backwardsWordOrder(title(i))}`),
  mirrorStyle("backwards-words-sort-alpha", "Words Sorted A–Z", (i) =>
    [...wordsOf(i)].sort((a, b) => a.localeCompare(b)).join(" · ")),
  mirrorStyle("backwards-words-sort-reverse", "Words Sorted Z–A", (i) =>
    [...wordsOf(i)].sort((a, b) => b.localeCompare(a)).join(" · ")),
  mirrorStyle("backwards-words-longest", "Longest Word First", (i) =>
    [...wordsOf(i)].sort((a, b) => splitGraphemes(b).length - splitGraphemes(a).length).join(" ⤵ ")),
  mirrorStyle("backwards-words-shortest", "Shortest Word First", (i) =>
    [...wordsOf(i)].sort((a, b) => splitGraphemes(a).length - splitGraphemes(b).length).join(" ⤴ ")),
  mirrorStyle("backwards-words-alt-mirror", "Alternating Mirror Words", (i) =>
    alternatingWords(i, (w) => mirrorText(w)), R),
  mirrorStyle("backwards-words-alt-backwards", "Alternating Backwards Words", (i) =>
    alternatingWords(i, (w) => backwardsText(w))),
  mirrorStyle("backwards-words-first-mirror", "First Word Mirror", (i) =>
    `🪞 ${firstWordTransformed(i, (w) => mirrorText(w))}`, R),
  mirrorStyle("backwards-words-last-mirror", "Last Word Mirror", (i) =>
    `${lastWordTransformed(i, (w) => mirrorText(w))} 🪞`, R),
  mirrorStyle("backwards-words-first-backwards", "First Word Backwards", (i) =>
    firstWordTransformed(i, (w) => backwardsText(w))),
  mirrorStyle("backwards-words-last-backwards", "Last Word Backwards", (i) =>
    lastWordTransformed(i, (w) => backwardsText(w))),
  mirrorStyle("backwards-words-initials", "Initials Reversed", (i) =>
    wordsOf(i).reverse().map((w) => (/[A-Za-z0-9]/.test(w) ? splitGraphemes(w)[0] ?? "" : w)).join(" · ")),

  // ---- Line (22) ----
  mirrorStyle("backwards-lines-numbered", "Lines Numbered Reversed", (i) =>
    numbered([...linesOf(i)].reverse(), (n) => `${n}. `)),
  mirrorStyle("backwards-lines-bulleted", "Lines Bulleted Reversed", (i) =>
    numbered([...linesOf(i)].reverse(), () => "• ")),
  mirrorStyle("backwards-lines-quoted", "Lines Quoted Reversed", (i) =>
    [...linesOf(i)].reverse().map((l) => `“${l}”`).join("\n")),
  mirrorStyle("backwards-lines-bracketed", "Lines Bracketed Reversed", (i) =>
    [...linesOf(i)].reverse().map((l) => `[${l}]`).join("\n")),
  mirrorStyle("backwards-lines-arrow", "Lines Arrow Reversed", (i) =>
    numbered([...linesOf(i)].reverse(), () => "➤ ")),
  mirrorStyle("backwards-lines-hash", "Lines Hash Reversed", (i) =>
    numbered([...linesOf(i)].reverse(), () => "# ")),
  mirrorStyle("backwards-lines-gt", "Lines Quote-Mark Reversed", (i) =>
    numbered([...linesOf(i)].reverse(), () => "> ")),
  mirrorStyle("backwards-lines-dash", "Lines Dash Reversed", (i) =>
    numbered([...linesOf(i)].reverse(), () => "— ")),
  mirrorStyle("backwards-lines-star", "Lines Star Reversed", (i) =>
    numbered([...linesOf(i)].reverse(), () => "★ ")),
  mirrorStyle("backwards-lines-check", "Lines Check Reversed", (i) =>
    numbered([...linesOf(i)].reverse(), () => "✓ ")),
  mirrorStyle("backwards-lines-each-backwards", "Each Line Backwards", (i) =>
    linesOf(i).map((l) => `↩ ${backwardsText(l)}`).join("\n")),
  mirrorStyle("mirror-lines-each", "Each Line Mirror", (i) =>
    linesOf(i).map((l) => `🪞 ${mirrorText(l)}`).join("\n"), R),
  mirrorStyle("backwards-lines-each-word-order", "Each Line Word Order", (i) =>
    linesOf(i).map((l) => `⇄ ${backwardsWordOrder(l)}`).join("\n")),
  mirrorStyle("backwards-lines-caps", "Lines Caps Reversed", (i) =>
    [...linesOf(i)].reverse().map((l) => l.toUpperCase()).join("\n") + " ⏎"),
  mirrorStyle("backwards-lines-lower", "Lines Lower Reversed", (i) =>
    [...linesOf(i)].reverse().map((l) => l.toLowerCase()).join("\n") + " ⏎"),
  mirrorStyle("backwards-lines-sort-alpha", "Lines Sorted A–Z", (i) =>
    [...linesOf(i)].sort((a, b) => a.localeCompare(b)).join("\n") + " ⤓"),
  mirrorStyle("backwards-lines-sort-reverse", "Lines Sorted Z–A", (i) =>
    [...linesOf(i)].sort((a, b) => b.localeCompare(a)).join("\n") + " ⤒"),
  mirrorStyle("backwards-lines-join-comma", "Lines Joined Comma", (i) =>
    `⏎ ${[...linesOf(i)].reverse().join(", ")}`),
  mirrorStyle("backwards-lines-join-pipe", "Lines Joined Pipe", (i) =>
    `⏎| ${[...linesOf(i)].reverse().join(" | ")}`),
  mirrorStyle("backwards-lines-blank-between", "Lines Blank Between", (i) =>
    [...linesOf(i)].reverse().join("\n\n") + "\n␣"),
  mirrorStyle("backwards-lines-indented", "Lines Indented Reversed", (i) =>
    [...linesOf(i)].reverse().map((l) => `    ${l}`).join("\n") + " ⇥"),
  mirrorStyle("backwards-lines-numbered-paren", "Lines Numbered Paren", (i) =>
    numbered([...linesOf(i)].reverse(), (n) => `${n}) `)),

  // ---- Sentence (22) ----
  mirrorStyle("backwards-sentence-order", "Sentence Order Reversed", (i) =>
    `¶ ${sentencesOf(i).reverse().join(" ")}`),
  mirrorStyle("backwards-sentence-words", "Sentence Words Reversed", (i) =>
    `§ ${sentencesOf(i).map((s) => backwardsWordOrder(s.replace(/[.!?…]+["')\]]*$/, "")) + (s.match(/[.!?…]+["')\]]*$/)?.[0] ?? "")).join(" ")}`),
  mirrorStyle("backwards-sentence-chars", "Sentence Chars Reversed", (i) =>
    `§ ${sentencesOf(i).map((s) => backwardsText(s)).join(" ")}`),
  mirrorStyle("mirror-sentence-each", "Sentence Mirror", (i) =>
    `🪞§ ${sentencesOf(i).map((s) => mirrorText(s)).join(" ")}`, R),
  mirrorStyle("backwards-sentence-numbered", "Sentences Numbered", (i) =>
    `¶ ${sentencesOf(i).reverse().map((s, n) => `${n + 1}. ${s}`).join(" ")}`),
  mirrorStyle("backwards-sentence-bulleted", "Sentences Bulleted", (i) =>
    `¶ ${sentencesOf(i).reverse().map((s) => `• ${s}`).join(" ")}`),
  mirrorStyle("backwards-sentence-quoted", "Sentences Quoted", (i) =>
    `¶ ${sentencesOf(i).reverse().map((s) => `“${s}”`).join(" ")}`),
  mirrorStyle("backwards-sentence-bracketed", "Sentences Bracketed", (i) =>
    `¶ ${sentencesOf(i).reverse().map((s) => `[${s}]`).join(" ")}`),
  mirrorStyle("backwards-sentence-caps", "Sentence Order Caps", (i) =>
    `¶ ${sentencesOf(i).reverse().join(" ").toUpperCase()}`),
  mirrorStyle("backwards-sentence-lower", "Sentence Order Lower", (i) =>
    `¶ ${sentencesOf(i).reverse().join(" ").toLowerCase()}`),
  mirrorStyle("backwards-sentence-title", "Sentence Order Title", (i) =>
    `¶✎ ${title(sentencesOf(i).reverse().join(" "))}`),
  mirrorStyle("backwards-sentence-exclaim", "Sentence Exclaim Swap", (i) =>
    `¡ ${sentencesOf(i).reverse().join(" ").replace(/\./g, "!")}`),
  mirrorStyle("backwards-sentence-question", "Sentence Question Swap", (i) =>
    `¿ ${sentencesOf(i).reverse().join(" ").replace(/\./g, "?")}`),
  mirrorStyle("backwards-sentence-no-punct", "Sentence No Punctuation", (i) =>
    `¶∅ ${sentencesOf(i).reverse().join(" ").replace(/[.!?…]/g, "")}`),
  mirrorStyle("backwards-sentence-initials", "Sentence Initials", (i) =>
    sentencesOf(i).reverse().map((s) => {
      const first = wordsOf(s)[0] ?? "";
      return /[A-Za-z0-9]/.test(first) ? splitGraphemes(first)[0] ?? "" : s;
    }).join(" · ") + " ¶"),
  mirrorStyle("backwards-sentence-longest", "Longest Sentence First", (i) =>
    `⤵ ${[...sentencesOf(i)].sort((a, b) => b.length - a.length).join(" ")}`),
  mirrorStyle("backwards-sentence-shortest", "Shortest Sentence First", (i) =>
    `⤴ ${[...sentencesOf(i)].sort((a, b) => a.length - b.length).join(" ")}`),
  mirrorStyle("backwards-sentence-join-pipe", "Sentences Joined Pipe", (i) =>
    sentencesOf(i).reverse().join(" | ") + " ¶"),
  mirrorStyle("backwards-sentence-join-semicolon", "Sentences Joined Semicolon", (i) =>
    sentencesOf(i).reverse().map((s) => s.replace(/[.!?…]+$/, "")).join("; ") + "; ¶"),
  mirrorStyle("backwards-sentence-alt-mirror", "Alternating Mirror Sentences", (i) =>
    `⇄ ${sentencesOf(i).map((s, n) => (n % 2 === 0 ? mirrorText(s) : s)).join(" ")} 🪞`, R),
  mirrorStyle("backwards-sentence-first-mirror", "First Sentence Mirror", (i) =>
    `① ${sentencesOf(i).map((s, n) => (n === 0 ? mirrorText(s) : s)).join(" ")} 🪞`, R),
  mirrorStyle("backwards-sentence-last-mirror", "Last Sentence Mirror", (i) => {
    const s = sentencesOf(i);
    return `ⓩ ${s.map((x, n) => (n === s.length - 1 ? mirrorText(x) : x)).join(" ")} 🪞`;
  }, R),

  // ---- Decorated (22) ----
  mirrorStyle("mirror-sparkles", "Mirror Sparkles", wrapMirror("✨ ", " ✨"), R),
  mirrorStyle("mirror-crown", "Mirror Crown", wrapMirror("♛ ", " ♛"), R),
  mirrorStyle("mirror-moon", "Mirror Moon", wrapMirror("☾ ", " ☽"), R),
  mirrorStyle("mirror-flower", "Mirror Flower", wrapMirror("✿ ", " ✿"), R),
  mirrorStyle("mirror-butterfly", "Mirror Butterfly", wrapMirror("˚ʚ ", " ɞ˚"), R),
  mirrorStyle("mirror-diamond", "Mirror Diamond", wrapMirror("◆ ", " ◆"), R),
  mirrorStyle("mirror-music", "Mirror Music", wrapMirror("♪ ", " ♪"), R),
  mirrorStyle("mirror-snow", "Mirror Snow", wrapMirror("❄ ", " ❄"), R),
  mirrorStyle("mirror-fire", "Mirror Fire", wrapMirror("🔥 ", " 🔥"), R),
  mirrorStyle("mirror-skull", "Mirror Skull", wrapMirror("💀 ", " 💀"), R),
  mirrorStyle("mirror-bow", "Mirror Bow", wrapMirror("୨୧ ", " ୨୧"), R),
  mirrorStyle("mirror-king", "Mirror King", wrapMirror("♔ ", " ♔"), R),
  mirrorStyle("mirror-queen", "Mirror Queen", wrapMirror("♕ ", " ♕"), R),
  mirrorStyle("mirror-leaf", "Mirror Leaf", wrapMirror("❧ ", " ❧"), R),
  mirrorStyle("mirror-blossom", "Mirror Blossom", wrapMirror("❀ ", " ❀"), R),
  mirrorStyle("mirror-soft-heart", "Mirror Soft Heart", wrapMirror("♡₊˚ ", " ˚₊♡"), R),
  mirrorStyle("mirror-double-heart", "Mirror Double Heart", wrapMirror("♥♥ ", " ♥♥"), R),
  mirrorStyle("mirror-star-wave", "Mirror Star Wave", wrapMirror("★彡 ", " 彡★"), R),
  mirrorStyle("mirror-angle", "Mirror Angle Frame", wrapMirror("« ", " »"), R),
  mirrorStyle("mirror-quote", "Mirror Quote Frame", wrapMirror("❝ ", " ❞"), R),
  mirrorStyle("backwards-sparkles", "Backwards Sparkles", wrapBack("✨ ", " ✨")),
  mirrorStyle("backwards-crown", "Backwards Crown", wrapBack("♛ ", " ♛")),
];
