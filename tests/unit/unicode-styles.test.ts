import { describe, expect, it } from "vitest";
import {
  GENERATOR_CATEGORY_TABS,
  STYLE_CATEGORIES,
} from "@/lib/constants/categories";
import {
  countUnicodeCharacters,
  enforceInputLimit,
  getMaxCombiningMarksPerCharacter,
  MAX_COMBINING_MARKS_PER_CHAR,
  MAX_INPUT_LENGTH,
  splitGraphemes,
} from "@/lib/unicode/limits";
import {
  getCategoryCounts,
  getStyleById,
  getStylesByCategory,
  INITIAL_POPULAR_DISPLAY_COUNT,
  TEXT_STYLES,
} from "@/lib/unicode/registry";
import {
  getTopNicknamesBatch,
  TOP_NICKNAMES_BATCH_COUNT,
  TOP_NICKNAMES_BATCH_SIZE,
} from "@/lib/unicode/nicknames";
import { toGlitch, toZalgo } from "@/lib/unicode/transforms";

/**
 * Helper verifying a string contains no unpaired UTF-16 surrogates.
 */
function hasLoneSurrogate(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(i + 1);
      if (Number.isNaN(next) || next < 0xdc00 || next > 0xdfff) {
        return true;
      }
      i += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return true;
    }
  }
  return false;
}

/**
 * Exact expected output snapshots for EVERY style in TEXT_STYLES.
 * Input combines uppercase (including Letterlike exception letters B, C, H, R, Z),
 * lowercase (including e, g, h, o), digits, punctuation, and emoji.
 */
const CANONICAL_INPUT = "Hi BHRZ egho 019! 🔥";

const EXACT_STYLE_EXPECTATIONS: Record<string, string> = {
  bold: "𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥",
  "bold-sans": "𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥",
  "bold-italic": "𝑯𝒊 𝑩𝑯𝑹𝒁 𝒆𝒈𝒉𝒐 019! 🔥",
  "sans-bold-italic": "𝙃𝙞 𝘽𝙃𝙍𝙕 𝙚𝙜𝙝𝙤 019! 🔥",
  "bold-fraktur": "𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥",
  italic: "𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥",
  "sans-italic": "𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥",
  script: "ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥",
  "bold-script": "𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥",
  "cursive-sparkle": "✧ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ✧",
  gothic: "ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥",
  "double-struck": "ℍ𝕚 𝔹ℍℝℤ 𝕖𝕘𝕙𝕠 𝟘𝟙𝟡! 🔥",
  bubble: "Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥",
  "negative-circle": "🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥",
  parenthesized: "🄗⒤ 🄑🄗🄡🄩 ⒠⒢⒣⒪ 0⑴⑼! 🔥",
  squared: "🄷🄸 🄱🄷🅁🅉 🄴🄶🄷🄾 019! 🔥",
  "negative-squared": "🅷🅸 🅱🅷🆁🆉 🅴🅶🅷🅾 019! 🔥",
  "small-caps": "Hɪ BHRZ ᴇɢʜᴏ 019! 🔥",
  superscript: "ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  subscript: "Hᵢ BHRZ ₑgₕₒ ₀₁₉! 🔥",
  "tiny-text": "ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  monospace: "𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥",
  "clean-sans": "𝖧𝗂 𝖡𝖧𝖱𝖹 𝖾𝗀𝗁𝗈 𝟢𝟣𝟫! 🔥",
  vaporwave: "Ｈ ｉ 　 Ｂ Ｈ Ｒ Ｚ 　 ｅ ｇ ｈ ｏ 　 ０ １ ９ ！ 　 🔥",
  fullwidth: "Ｈｉ　ＢＨＲＺ　ｅｇｈｏ　０１９！　🔥",
  "aesthetic-spaced": "H ɪ   B H R Z   ᴇ ɢ ʜ ᴏ   0 1 9 !   🔥",
  "upside-down": "🔥 ¡6Ɩ0 oɥƃǝ ZᴚH𐐒 ᴉH",
  "mirror-text": "🔥 !910 oʜǫɘ ƸЯHᙠ iH",
  "reversed-text": "🔥 !910 ohge ZRHB iH",
  zalgo: toZalgo(CANONICAL_INPUT, 6),
  "glitch-text": toGlitch(CANONICAL_INPUT, 3),
  "star-decorated": "★彡 Hi BHRZ egho 019! 🔥 彡★",
  "heart-decorated": "♥·♡ Hi BHRZ egho 019! 🔥 ♡·♥",
  "bracket-decorated": "【 Hi BHRZ egho 019! 🔥 】",
  "flower-decorated": "✿.｡.:* Hi BHRZ egho 019! 🔥 *:.｡.✿",
  "arrow-decorated": "➤ Hi BHRZ egho 019! 🔥 ◄",
  "crown-decorated": "♔ Hi BHRZ egho 019! 🔥 ♔",
  "symbol-wings": "꧁ Hi BHRZ egho 019! 🔥 ꧂",
  "symbol-corner-brackets": "『Hi BHRZ egho 019! 🔥』",
  "symbol-stars": "★ Hi BHRZ egho 019! 🔥 ★",
  "symbol-hearts": "♡ Hi BHRZ egho 019! 🔥 ♡",
  "symbol-ornate": "༺ Hi BHRZ egho 019! 🔥 ༻",
  "symbol-blade": "༒ Hi BHRZ egho 019! 🔥 ༒",
  "symbol-crown": "亗 Hi BHRZ egho 019! 🔥 亗",
  "symbol-kaomoji": "×͜× Hi BHRZ egho 019! 🔥",
};

describe("Central Style Registry — Exhaustive Style Coverage", () => {
  it("has an exact expected-output unit test for every registered style", () => {
    const registeredIds = TEXT_STYLES.map((s) => s.id).sort();
    const testedIds = Object.keys(EXACT_STYLE_EXPECTATIONS).sort();
    expect(testedIds).toEqual(registeredIds);
  });

  it("has unique style IDs, 20 non-empty categories, and the top 15 popular styles ordered first", () => {
    const uniqueIds = new Set(TEXT_STYLES.map((s) => s.id));
    expect(uniqueIds.size).toBe(TEXT_STYLES.length);
    expect(STYLE_CATEGORIES).toHaveLength(20);

    const counts = getCategoryCounts();
    expect(counts.all).toBe(TEXT_STYLES.length);
    expect(counts.popular).toBe(INITIAL_POPULAR_DISPLAY_COUNT);
    expect(counts.script).toBeGreaterThanOrEqual(2);
    expect(counts.blackletter).toBeGreaterThanOrEqual(2);
    expect(counts.superscript).toBeGreaterThanOrEqual(1);
    expect(counts.subscript).toBeGreaterThanOrEqual(1);
    expect(counts["double-struck"]).toBeGreaterThanOrEqual(1);
    expect(counts.monospace).toBeGreaterThanOrEqual(1);
    expect(counts.vaporwave).toBeGreaterThanOrEqual(2);
    expect(counts.glitch).toBeGreaterThanOrEqual(2);
    expect(counts.zalgo).toBeGreaterThanOrEqual(1);
    expect(INITIAL_POPULAR_DISPLAY_COUNT).toBe(15);

    // First 15 styles in registry must all be tagged popular so default "All" surfaces top 15 first
    for (const topStyle of TEXT_STYLES.slice(0, INITIAL_POPULAR_DISPLAY_COUNT)) {
      expect(topStyle.categories).toContain("popular");
    }

    for (const cat of STYLE_CATEGORIES) {
      expect(counts[cat.id]).toBeGreaterThan(0);
      expect(getStylesByCategory(cat.id).length).toBe(counts[cat.id]);
    }

    // Verify all 17 pill-tab categories exist with real non-empty style counts
    expect(GENERATOR_CATEGORY_TABS.map((c) => c.id)).toEqual([
      "all",
      "popular",
      "bold",
      "italic",
      "cursive",
      "gothic",
      "bubble",
      "small-text",
      "superscript",
      "subscript",
      "double-struck",
      "monospace",
      "vaporwave",
      "glitch",
      "zalgo",
      "decorative",
      "symbols",
    ]);
    for (const tab of GENERATOR_CATEGORY_TABS) {
      expect(counts[tab.id]).toBeGreaterThan(0);
    }
  });

  it.each(TEXT_STYLES.map((style) => [style.id, style] as const))(
    "style '%s' produces exact expected output and preserves edge cases",
    (styleId, style) => {
      // 1. Exact expected output (uppercase, lowercase, Letterlike holes, numbers, punctuation, emoji)
      const actual = style.transform(CANONICAL_INPUT);
      expect(actual).toBe(EXACT_STYLE_EXPECTATIONS[styleId]);
      expect(hasLoneSurrogate(actual)).toBe(false);

      // 2. Empty input returns empty string
      expect(style.transform("")).toBe("");

      // 3. Uppercase A-Z transforms without lone surrogates
      const upperOut = style.transform("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
      expect(upperOut.length).toBeGreaterThan(0);
      expect(hasLoneSurrogate(upperOut)).toBe(false);

      // 4. Lowercase a-z transforms without lone surrogates
      const lowerOut = style.transform("abcdefghijklmnopqrstuvwxyz");
      expect(lowerOut.length).toBeGreaterThan(0);
      expect(hasLoneSurrogate(lowerOut)).toBe(false);

      // 5. Numbers 0-9 handled safely
      const digitsOut = style.transform("0123456789");
      expect(digitsOut.length).toBeGreaterThan(0);
      expect(hasLoneSurrogate(digitsOut)).toBe(false);

      // 6. Punctuation handled cleanly
      const punctOut = style.transform(".,!?;:-()[]");
      expect(punctOut.length).toBeGreaterThan(0);
      expect(hasLoneSurrogate(punctOut)).toBe(false);

      // 7. Complex emoji (ZWJ family + flag + skin tone) never corrupted
      const complexEmoji = "👨‍👩‍👧‍👦 🇵🇰 👋🏽";
      const emojiOut = style.transform(complexEmoji);
      expect(hasLoneSurrogate(emojiOut)).toBe(false);
      expect(emojiOut).toContain("👨‍👩‍👧‍👦");
      expect(emojiOut).toContain("🇵🇰");
      expect(emojiOut).toContain("👋🏽");

      // 8. Urdu & Arabic text is strictly preserved (PRD Section 4.3)
      const urdu = "سلام دنیا";
      const arabic = "مرحبا بالعالم";
      const urduOut = style.transform(urdu);
      const arabicOut = style.transform(arabic);
      if (
        styleId === "upside-down" ||
        styleId === "mirror-text" ||
        styleId === "reversed-text"
      ) {
        expect(splitGraphemes(urduOut).reverse().join("")).toBe(urdu);
      } else if (style.usesCombiningMarks) {
        expect(urduOut.normalize("NFD").replace(/[\u0300-\u036f]/g, "")).toContain("س");
      } else {
        expect(urduOut).toContain(urdu);
        expect(arabicOut).toContain(arabic);
      }
    },
  );

  it("verifies exact Unicode Letterlike Symbol exceptions (no broken/unassigned glyphs)", () => {
    // Italic 'h' must be U+210E, NOT unassigned U+1D455
    const italic = getStyleById("italic");
    expect(italic?.transform("h")).toBe("\u210E");

    // Script holes B, E, F, H, I, L, M, R, e, g, o
    const script = getStyleById("script");
    expect(script?.transform("BEFHILMRego")).toBe(
      "\u212C\u2130\u2131\u210B\u2110\u2112\u2133\u211B\u212F\u210A\u2134",
    );

    // Fraktur holes C, H, I, R, Z
    const gothic = getStyleById("gothic");
    expect(gothic?.transform("CHIRZ")).toBe("\u212D\u210C\u2111\u211C\u2128");

    // Double-struck holes C, H, N, P, Q, R, Z
    const doubleStruck = getStyleById("double-struck");
    expect(doubleStruck?.transform("CHNPQRZ")).toBe(
      "\u2102\u210D\u2115\u2119\u211A\u211D\u2124",
    );
  });

  it("preserves whitespace and multiline formatting cleanly", () => {
    const bold = getStyleById("bold");
    expect(bold?.transform("Line 1\n  Line 2")).toBe("𝐋𝐢𝐧𝐞 𝟏\n  𝐋𝐢𝐧𝐞 𝟐");

    const vaporwave = getStyleById("vaporwave");
    expect(vaporwave?.transform("AB\nCD")).toBe("Ａ Ｂ\nＣ Ｄ");
  });
});

describe("Input Limits & Combining Mark Safety (PRD Section 3.4 & 16.1)", () => {
  it("enforces the exact 1,000-character limit without truncating <= 1,000 chars", () => {
    const exact1000 = "a".repeat(MAX_INPUT_LENGTH);
    const res = enforceInputLimit(exact1000);
    expect(res.length).toBe(1000);
    expect(res.isAtLimit).toBe(true);
    expect(res.wasTruncated).toBe(false);
    expect(res.value).toBe(exact1000);
  });

  it("truncates input above 1,000 characters without splitting surrogate pairs or emoji", () => {
    const overLimit = `${"x".repeat(999)}🔥🎉`;
    const res = enforceInputLimit(overLimit);
    expect(res.length).toBe(1000);
    expect(res.wasTruncated).toBe(true);
    expect(res.isAtLimit).toBe(true);
    expect(hasLoneSurrogate(res.value)).toBe(false);
    expect(res.value.endsWith("🔥")).toBe(true);
    expect(countUnicodeCharacters(res.value)).toBe(1000);
  });

  it("strictly caps Zalgo and Glitch marks at <= 10 combining marks per character", () => {
    const zalgoDefault = toZalgo("Hello World! 123 🔥");
    expect(getMaxCombiningMarksPerCharacter(zalgoDefault)).toBeLessThanOrEqual(
      MAX_COMBINING_MARKS_PER_CHAR,
    );
    expect(getMaxCombiningMarksPerCharacter(zalgoDefault)).toBe(6);

    // Even with abusive intensity=999, strictly clamped to 10
    const zalgoExtreme = toZalgo("TestExtreme", 999);
    expect(getMaxCombiningMarksPerCharacter(zalgoExtreme)).toBe(
      MAX_COMBINING_MARKS_PER_CHAR,
    );

    const glitchExtreme = toGlitch("GlitchExtreme", 999);
    expect(getMaxCombiningMarksPerCharacter(glitchExtreme)).toBe(
      MAX_COMBINING_MARKS_PER_CHAR,
    );

    // Deterministic output for identical inputs (hydration-safe)
    expect(toZalgo("StableText")).toBe(toZalgo("StableText"));
    expect(toGlitch("StableText")).toBe(toGlitch("StableText"));

    // Never attaches combining marks to spaces, newlines, or emoji
    const whitespaceCheck = toZalgo("   \n\t 🔥");
    expect(whitespaceCheck).toBe("   \n\t 🔥");
  });

  it("clamps oversized inputs inside transforms gracefully", () => {
    const bold = getStyleById("bold");
    const huge = "A".repeat(1500);
    const out = bold?.transform(huge) ?? "";
    expect(countUnicodeCharacters(out)).toBe(MAX_INPUT_LENGTH);
  });
});

describe("Top Nicknames Shuffle Engine (PRD v1.6 Section 3.2)", () => {
  it("generates 5 distinct decorated nicknames per batch and shuffles cleanly across batches", () => {
    expect(TOP_NICKNAMES_BATCH_SIZE).toBe(5);
    expect(TOP_NICKNAMES_BATCH_COUNT).toBeGreaterThanOrEqual(4);

    const batch0 = getTopNicknamesBatch("Your Name", 0);
    const batch1 = getTopNicknamesBatch("Your Name", 1);

    expect(batch0).toHaveLength(5);
    expect(batch1).toHaveLength(5);

    const ids0 = new Set(batch0.map((n) => n.id));
    const ids1 = new Set(batch1.map((n) => n.id));
    expect(ids0.size).toBe(5);
    expect(ids1.size).toBe(5);

    // Shuffling to the next batch produces 5 strictly different templates
    for (const id of ids1) {
      expect(ids0.has(id)).toBe(false);
    }

    // Preserves Urdu/Arabic text and emoji safely inside decorative frames
    const urduBatch = getTopNicknamesBatch("سلام 🔥", 0);
    for (const item of urduBatch) {
      expect(item.output).toContain("سلام 🔥");
    }
  });
});
