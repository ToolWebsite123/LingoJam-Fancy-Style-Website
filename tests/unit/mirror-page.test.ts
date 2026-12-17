import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PHASE3_TOOL_PAGES } from "@/content/tools/phase3-tools";
import { MIRROR_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { MIRROR_FILTER_GROUPS, MIRROR_STYLE_IDS } from "@/lib/mirror/groups";
import {
  checkPalindrome,
  decodeByMode,
  decodeMirror,
  mirrorAlphabetRows,
  mirrorText,
  reverseByMode,
} from "@/lib/mirror/mirror";
import { buildSvg } from "@/lib/image/svgExport";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("mirror & reverse text generator page", () => {
  it("132 styles 6x22, registry 1795, unique outputs", () => {
    expect(MIRROR_STYLE_IDS).toHaveLength(132);
    expect(new Set(MIRROR_STYLE_IDS).size).toBe(132);
    for (const id of MIRROR_STYLE_IDS) expect(getStyleById(id), id).toBeDefined();
    expect(TEXT_STYLES.length).toBe(1795);
    const groups = MIRROR_FILTER_GROUPS.filter((g) => g.id !== "all" && g.id !== "safe");
    expect(groups.map((g) => g.id)).toEqual(["mirror", "backwards", "word", "line", "sentence", "decorated"]);
    for (const g of groups) expect(g.styleIds, g.id).toHaveLength(22);
    expect(PHASE3_TOOL_PAGES["mirror-text-generator"].styleIds).toHaveLength(132);
    expect(PHASE3_TOOL_PAGES["mirror-text-generator"].seoTitle).toContain("132");
    for (const sample of ["Hello World 2026", "Mirror Text 123", "Big BHRZ eglo 239!"]) {
      const out = MIRROR_STYLE_IDS.map((id) => getStyleById(id)!.transform(sample));
      expect(new Set(out).size, sample).toBe(132);
    }
    // Whole-registry uniqueness on the standard samples (custom-alpha
    // plain presets intentionally match their base alphabets)
    for (const sample of ["Hello World 2026"]) {
      const pool = TEXT_STYLES.filter((s) => !s.id.startsWith("custom-alpha-"));
      const out = pool.map((s) => s.transform(sample));
      expect(new Set(out).size).toBe(pool.length);
    }
  });

  it("mirror glyphs honest digits, decoder round-trips", () => {
    expect(mirrorText("Mirror Text 123")).toBe("ƐƧƖ ƚxɘT ɿoɿɿiM");
    expect(decodeMirror("ƐƧƖ ƚxɘT ɿoɿɿiM")).toBe("Mirror Text 123");
    expect(decodeMirror(mirrorText("Hello World"))).toBe("Hello World");
    // Other tools' glyph variants decode too
    expect(decodeMirror("ƐςƖ ɈxɘT ɿoɿɿiM")).toBe("Mirror Text 123");
    // Digits 0 4 6 7 8 9 stay plain — no faked glyphs
    expect(mirrorAlphabetRows().digits).toBe("0ƖƧƐ4Ƽ6789");
    expect(decodeByMode("321 txeT rorriM", "reverse")).toBe("Mirror Text 123");
  });

  it("modes: char/word/line/sentence, grapheme-safe emoji", () => {
    const multi = "First one here.\nSecond line wins!\nThird sentence?";
    expect(reverseByMode(multi, "line-order")).toBe("Third sentence?\nSecond line wins!\nFirst one here.");
    expect(reverseByMode(multi, "sentence-order")).toBe("Third sentence? Second line wins! First one here.");
    expect(reverseByMode("Hello brave World", "word-order")).toBe("World brave Hello");
    expect(reverseByMode("Hello brave World", "each-word")).toBe("olleH evarb dlroW");
    expect(reverseByMode("One two. Three four!", "each-sentence-words")).toBe("two One. four Three!");
    const emoji = "👨‍👩‍👧 🇵🇰 👍🏽 e\u0301";
    const reversed = reverseByMode(emoji, "char");
    expect(reversed).toContain("👨‍👩‍👧");
    expect(reversed).toContain("🇵🇰");
    expect(reversed).not.toContain("🇰🇵");
    expect(reversed).toContain("👍🏽");
    expect(reversed).toContain("e\u0301");
    expect(reverseByMode(reversed, "char")).toBe(emoji);
    expect(mirrorText(emoji)).toContain("🇵🇰");
  });

  it("palindrome checker normalized", () => {
    expect(checkPalindrome("A man, a plan, a canal: Panama").isPalindrome).toBe(true);
    expect(checkPalindrome("Race Car").isPalindrome).toBe(true);
    expect(checkPalindrome("Hello World").isPalindrome).toBe(false);
    expect(checkPalindrome("").isPalindrome).toBe(false);
  });

  it("safe only 12 plain styles, mirror glyphs not safe", () => {
    const safe = MIRROR_FILTER_GROUPS.find((g) => g.id === "safe")!;
    expect(safe.styleIds).toHaveLength(12);
    for (const id of safe.styleIds) {
      expect(MIRROR_STYLE_IDS).toContain(id);
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
    }
    expect(getStyleCompatibility(getStyleById("mirror-text")!).level).not.toBe("safe");
  });

  it("24 image fonts self-hosted + SVG exact flip transform", () => {
    expect(MIRROR_IMAGE_FONTS).toHaveLength(24);
    for (const font of MIRROR_IMAGE_FONTS) {
      expect(existsSync(join(process.cwd(), "public/fonts/mirror", `${font.slug}.woff2`)), font.slug).toBe(true);
    }
    const svg = buildSvg({
      text: "AMBULANCE", fontFamily: "Anton", fontWeight: 400, color: "#800F3A",
      fontSize: 48, background: null, fontBase64: "AAAA", textWidth: 300, flipHorizontal: true,
    });
    expect(svg).toContain("scale(-1 1)");
    expect(svg).toContain("@font-face");
  });
});
