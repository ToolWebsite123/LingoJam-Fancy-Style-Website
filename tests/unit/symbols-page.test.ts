import { describe, expect, it } from "vitest";
import { SYMBOL_COUNT } from "@/lib/symbols/count";
import {
  SYMBOLS,
  SYMBOL_CATEGORIES,
  categoryCounts,
  codepointsOf,
  searchSymbols,
  symbolByGlyph,
} from "@/lib/symbols/symbols";

describe("fancy symbols library", () => {
  it("has 1722 deduplicated unique glyphs and count constant matches", () => {
    expect(SYMBOLS.length).toBe(1722);
    expect(SYMBOL_COUNT).toBe(SYMBOLS.length);
    expect(new Set(SYMBOLS.map((s) => s.glyph)).size).toBe(SYMBOLS.length);
    expect(SYMBOLS.length).toBeGreaterThan(1000);
  });

  it("covers every requested category with real items", () => {
    const counts = categoryCounts();
    for (const cat of SYMBOL_CATEGORIES.filter((c) => c.id !== "all")) {
      expect(counts.get(cat.id) ?? 0, cat.id).toBeGreaterThan(20);
    }
    expect([...counts.values()].reduce((a, b) => a + b, 0)).toBe(SYMBOLS.length);
  });

  it("crown search finds chess crowns and emoji crown first", () => {
    const results = searchSymbols("crown");
    const glyphs = results.map((s) => s.glyph);
    expect(glyphs).toContain("♛");
    expect(glyphs).toContain("♔");
    expect(glyphs).toContain("👑");
    expect(glyphs.indexOf("👑")).toBeLessThan(5);
    expect(results[0]!.keywords).toContain("crown");
  });

  it("searches by name, keyword and codepoint", () => {
    expect(searchSymbols("black star").map((s) => s.glyph)).toContain("★");
    expect(searchSymbols("2605").map((s) => s.glyph)).toContain("★");
    expect(searchSymbols("U+2665").map((s) => s.glyph)).toContain("♥");
    expect(searchSymbols("heart").length).toBeGreaterThan(20);
    expect(searchSymbols("kaomoji").length).toBeGreaterThan(50);
    expect(searchSymbols("zzzznope")).toEqual([]);
  });

  it("category and safe filters work", () => {
    const hearts = searchSymbols("", "hearts");
    expect(hearts.every((s) => s.category === "hearts")).toBe(true);
    const safe = searchSymbols("", "all", true);
    expect(safe.every((s) => s.risk === "Safe" || s.risk === "Most apps")).toBe(true);
    expect(safe.length).toBeLessThan(SYMBOLS.length);
    expect(safe.map((s) => s.glyph)).toContain("★");
  });

  it("every symbol has name, codepoints and a risk label", () => {
    for (const s of SYMBOLS) {
      expect(s.name.length).toBeGreaterThan(0);
      expect(s.codepoints).toMatch(/^U\+[0-9A-F]{4,}/);
      expect(["Safe", "Most apps", "Box risk", "Emoji"]).toContain(s.risk);
    }
    expect(codepointsOf("★")).toBe("U+2605");
    expect(symbolByGlyph("♛")?.name).toContain("Crown");
    expect(symbolByGlyph("👑")?.risk).toBe("Emoji");
  });
});
