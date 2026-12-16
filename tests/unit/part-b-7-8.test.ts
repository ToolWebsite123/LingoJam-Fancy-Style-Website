import { describe, expect, it } from "vitest";
import {
  TATWEEL,
  URDU_ALPHABET,
  URDU_TRY_PRESETS,
  URDU_VARIANTS,
  addKashida,
  addTrailingKashida,
  canStretchBetween,
  containsArabicScript,
  getUrduVariantsByCategory,
} from "@/lib/urdu/urdu";
import {
  BIO_BUILDER_STYLE_IDS,
  BIO_PLATFORMS,
  BIO_PRESETS,
  composeBio,
  countBio,
  moveLine,
  type BioBuilderLine,
} from "@/lib/bio/builder";
import { getToolByUrl, getLiveToolsBySection } from "@/lib/constants/tools";
import { searchLocalCatalog } from "@/lib/search/index";

describe("Part B 7: Urdu kashida transforms", () => {
  it("stretches only between joining letters", () => {
    // احمد: ا(non) ح م د — ح-م and م-د join, ا-ح must not stretch
    expect(addKashida("احمد", 2)).toBe(`اح${TATWEEL.repeat(2)}م${TATWEEL.repeat(2)}د`);
    // محبت: every join is dual-joining
    expect(addKashida("محبت", 1)).toBe(
      `م${TATWEEL}ح${TATWEEL}ب${TATWEEL}ت`,
    );
  });

  it("never stretches after right-joining (non-joiner) letters", () => {
    for (const nonJoiner of ["ا", "آ", "د", "ڈ", "ذ", "ر", "ڑ", "ز", "ژ", "و", "ے"]) {
      expect(canStretchBetween(nonJoiner, "ب"), nonJoiner).toBe(false);
    }
    // اردو: ا ر د و — no valid join at all, text unchanged
    expect(addKashida("اردو", 3)).toBe("اردو");
    // پاکستان: پ ا ک س ت ا ن — stretch پ? no (ا after پ is fine: پ joins
    // forward to ا), but never after ا
    const out = addKashida("پاکستان", 1);
    expect(out).not.toContain(`ا${TATWEEL}`);
    expect(out).toContain(TATWEEL);
  });

  it("keeps lam-alef ligature and اللہ untouched", () => {
    expect(addKashida("سلام", 2)).not.toContain(`ل${TATWEEL}ا`);
    expect(addKashida("اللہ", 3)).toBe("اللہ");
    expect(addKashida("الله", 3)).toBe("الله");
    const mashallah = addKashida("ماشاءاللہ", 2);
    expect(mashallah).toContain("اللہ");
    expect(mashallah).not.toContain(`ل${TATWEEL}ل`);
    expect(mashallah).not.toContain(`ل${TATWEEL}ہ`);
  });

  it("preserves spaces, digits, punctuation and combining marks", () => {
    expect(addKashida("محبت 2026!", 1)).toBe(
      `م${TATWEEL}ح${TATWEEL}ب${TATWEEL}ت 2026!`,
    );
    // shadda (U+0651) stays attached to its letter
    const withShadda = "مُحَمَّد";
    const stretched = addKashida(withShadda, 1);
    expect(stretched.replaceAll(TATWEEL, "")).toBe(withShadda);
    // ZWNJ blocks the join it marks
    expect(addKashida("می‌خواهم", 2)).not.toContain(`ی${TATWEEL}خ`);
    // already-stretched text is not double-stretched at the same join
    expect(addKashida(`مح${TATWEEL}بت`, 2)).not.toContain(TATWEEL.repeat(3));
  });

  it("supports alternate / first / last patterns and trailing kashida", () => {
    const alternate = addKashida("محبت", 2, "alternate");
    expect(alternate.split(TATWEEL.repeat(2))).toHaveLength(3); // 2 joins
    expect(addKashida("محبت", 3, "first")).toBe(
      `م${TATWEEL.repeat(3)}حبت`,
    );
    expect(addKashida("محبت", 3, "last")).toBe(
      `محب${TATWEEL.repeat(3)}ت`,
    );
    expect(addTrailingKashida("مریم", 3)).toBe(`مریم${TATWEEL.repeat(3)}`);
    expect(addTrailingKashida("hello", 3)).toBe("hello");
    expect(addKashida("", 2)).toBe("");
    expect(addKashida("محبت", 0)).toBe("محبت");
  });

  it("has 60+ honest variants with unique ids and distinct outputs", () => {
    expect(URDU_VARIANTS.length).toBeGreaterThanOrEqual(60);
    expect(new Set(URDU_VARIANTS.map((v) => v.id)).size).toBe(
      URDU_VARIANTS.length,
    );
    const outputs = URDU_VARIANTS.map((v) => v.transform("احمد"));
    expect(new Set(outputs).size).toBe(outputs.length);
    for (const category of ["kashida", "frames", "ornaments", "islamic", "brackets"] as const) {
      expect(getUrduVariantsByCategory(category).length).toBeGreaterThanOrEqual(8);
    }
    // Every variant keeps the user's letters (decoration only)
    for (const variant of URDU_VARIANTS) {
      expect(variant.transform("محبت")).toContain("محبت".slice(0, 1));
    }
    expect(URDU_TRY_PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(URDU_TRY_PRESETS.every(containsArabicScript)).toBe(true);
    expect(URDU_ALPHABET).toContain("ڑ");
    expect(URDU_ALPHABET).toContain("ے");
    expect(URDU_ALPHABET).toContain("ں");
    expect(containsArabicScript("hello")).toBe(false);
  });
});

const line = (
  text: string,
  styleId = "plain",
  kind: "text" | "divider" = "text",
): BioBuilderLine => ({ id: `${kind}-${text}`, kind, text, styleId });

describe("Part B 8: Bio Builder compose + counting", () => {
  it("composes styled lines, dividers and drops empties/dangling dividers", () => {
    const bio = composeBio([
      line("─ ✦ ─", "plain", "divider"),
      line("Hello", "bold-sans"),
      line(""),
      line("─ ✦ ─", "plain", "divider"),
      line("─ ✦ ─", "plain", "divider"),
      line("world", "plain"),
      line("─ ✦ ─", "plain", "divider"),
    ]);
    const parts = bio.split("\n");
    expect(parts).toHaveLength(3);
    expect(parts[0]).not.toBe("Hello"); // styled
    expect(parts[1]).toBe("─ ✦ ─");
    expect(parts[2]).toBe("world");
    expect(composeBio([])).toBe("");
    expect(composeBio([line("only")])).toBe("only");
  });

  it("counts Instagram on UTF-16 and other platforms on graphemes", () => {
    const lines = [line("Hello", "bold-sans")]; // astral math letters
    const ig = countBio(lines, "instagram");
    expect(ig.utf16).toBe(10);
    expect(ig.graphemes).toBe(5);
    expect(ig.primary).toBe(10);
    expect(ig.limit).toBe(150);
    const tiktok = countBio(lines, "tiktok");
    expect(tiktok.primary).toBe(5);
    expect(tiktok.limit).toBe(80);
    const ff = countBio([line("x".repeat(60))], "free-fire");
    expect(ff.limit).toBe(50);
    expect(ff.overLimit).toBe(true);
    expect(ff.remaining).toBe(-10);
  });

  it("reorders lines purely and clamps at the edges", () => {
    const lines = [line("a"), line("b"), line("c")];
    expect(moveLine(lines, 0, 1).map((l) => l.text)).toEqual(["b", "a", "c"]);
    expect(moveLine(lines, 2, -1).map((l) => l.text)).toEqual(["a", "c", "b"]);
    expect(moveLine(lines, 0, -1).map((l) => l.text)).toEqual(["a", "b", "c"]);
    expect(moveLine(lines, 2, 1).map((l) => l.text)).toEqual(["a", "b", "c"]);
    expect(lines.map((l) => l.text)).toEqual(["a", "b", "c"]); // untouched
  });

  it("offers popular registry styles + plain, platforms and presets", () => {
    expect(BIO_BUILDER_STYLE_IDS[0]).toBe("plain");
    expect(BIO_BUILDER_STYLE_IDS).toContain("bold-sans");
    expect(BIO_BUILDER_STYLE_IDS).toContain("script");
    expect(new Set(BIO_BUILDER_STYLE_IDS).size).toBe(BIO_BUILDER_STYLE_IDS.length);
    expect(BIO_PLATFORMS.map((p) => p.id)).toEqual([
      "instagram",
      "tiktok",
      "free-fire",
      "discord",
      "x",
      "facebook",
      "whatsapp",
    ]);
    expect(BIO_PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const preset of BIO_PRESETS) {
      const composed = composeBio(
        preset.lines.map((l, i) => ({
          id: `${preset.id}-${i}`,
          kind: l.kind ?? "text",
          text: l.text,
          styleId: l.styleId,
        })),
      );
      expect(composed.length, preset.id).toBeGreaterThan(0);
    }
  });
});

describe("Part B 7-8: registry / nav / search wiring", () => {
  it("registers both pages live in their nav sections", () => {
    expect(getToolByUrl("/urdu-stylish-text")?.isLive).toBe(true);
    expect(getToolByUrl("/bio-builder")?.isLive).toBe(true);
    expect(
      getLiveToolsBySection("text-styles").map((t) => t.url),
    ).toContain("/urdu-stylish-text");
    expect(
      getLiveToolsBySection("social-media").map((t) => t.url),
    ).toContain("/bio-builder");
  });

  it("finds both pages through local search", () => {
    expect(
      searchLocalCatalog("urdu").tools.map((t) => t.href),
    ).toContain("/urdu-stylish-text");
    expect(
      searchLocalCatalog("bio builder").tools.map((t) => t.href),
    ).toContain("/bio-builder");
  });
});
