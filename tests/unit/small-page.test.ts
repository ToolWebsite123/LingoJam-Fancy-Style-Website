import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { SMALL_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { applyCursiveDigits } from "@/lib/cursive/cursiveOptions";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { normalizeFancyUnicodeToPlain } from "@/lib/unicode/utilities";

describe("small text generator page", () => {
  it("lists 126 tiny styles, registry 1626, all ids resolve, outputs unique", () => {
    const config = getStyleToolConfig("small-text-generator");
    expect(config.styleIds).toHaveLength(126);
    expect(new Set(config.styleIds).size).toBe(126);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1626);
    expect(config.seoTitle).toContain("126 Superscript, Subscript & Tiny Styles");
    expect(config.relatedToolUrls).toContain("/small-caps-generator");
    for (const sample of ["Hello World 2026"]) {
      const outputs = config.styleIds.map((id) =>
        getStyleById(id)!.transform(sample),
      );
      expect(new Set(outputs).size, sample).toBe(126);
    }
  });

  it("q never leaks plain in superscript; ᑫ lookalike is consistent", () => {
    expect(getStyleById("superscript")!.transform("Qq")).toBe("ᑫᑫ");
    expect(getStyleById("superscript-lowercase")!.transform("Qq")).toBe("ᑫᑫ");
    expect(getStyleById("superscript-caps")!.transform("Qq")).toBe("ᑫᑫ");
    expect(getStyleById("tiny-text")!.transform("Qq")).toBe("ǫᑫ");
    for (const id of [
      "superscript",
      "superscript-spaced",
      "superscript-sentence",
      "tiny-spaced",
    ]) {
      expect(getStyleById(id)!.transform("Qq"), id).not.toMatch(/[Qq]/);
    }
  });

  it("subscript partial alphabet is honest; filled completes the word", () => {
    // Genuine subscript letters shrink; b/c/d/f/g/q/w/y/z stay full-size.
    expect(getStyleById("subscript")!.transform("hello")).toBe("ₕₑₗₗₒ");
    expect(getStyleById("subscript")!.transform("bcdfgqwyz")).toBe("bcdfgqwyz");
    expect(getStyleById("subscript")!.transform("H2O")).toBe("H₂O");
    // Filled mix: no plain letters leak.
    const filled = getStyleById("subscript-filled")!.transform(
      "abcdefghijklmnopqrstuvwxyz",
    );
    expect(filled).not.toMatch(/[A-Za-z]/);
    expect(getStyleById("subscript-filled")!.transform("Qq")).toBe("ᑫᑫ");
    expect(getStyleById("subscript-digits")!.transform("H2O")).toBe("H₂O");
    expect(getStyleById("superscript-digits")!.transform("E=mc2")).toBe("E=mc²");
  });

  it("digits convert superscript/subscript consistently incl. Decorate modes", () => {
    expect(getStyleById("superscript")!.transform("2026")).toBe("²⁰²⁶");
    expect(getStyleById("subscript")!.transform("2026")).toBe("₂₀₂₆");
    expect(applyCursiveDigits("Est 2026", "superscript")).toBe("Est ²⁰²⁶");
    expect(applyCursiveDigits("Est 2026", "subscript")).toBe("Est ₂₀₂₆");
    // Already-styled digits remap between sets.
    expect(applyCursiveDigits("²⁰²⁶", "subscript")).toBe("₂₀₂₆");
    expect(applyCursiveDigits("₂₀₂₆", "superscript")).toBe("²⁰²⁶");
    expect(applyCursiveDigits("Est 2026", "plain")).toBe("Est 2026");
  });

  it("safe set is complete superscript; subscript and line marks are risky", () => {
    for (const id of [
      "superscript",
      "superscript-spaced",
      "wide-spaced-superscript",
      "superscript-caps",
      "superscript-lowercase",
      "superscript-sentence",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).not.toBe("risky");
    }
    for (const id of [
      "subscript",
      "subscript-filled",
      "subscript-title-filled",
      "superscript-underline",
      "tiny-strike",
      "subscript-wavy",
      "royal-superscript",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
    }
  });

  it("Urdu and emoji pass through; decoder restores plain text", () => {
    const out = getStyleById("superscript")!.transform("سلام Hi 🔥");
    expect(out).toContain("سلام");
    expect(out).toContain("🔥");
    expect(normalizeFancyUnicodeToPlain("ᴴᵉˡˡᵒ ²⁰²⁶")).toBe("Hello 2026");
    expect(normalizeFancyUnicodeToPlain("ᑫᑫ")).toBe("QQ");
    expect(normalizeFancyUnicodeToPlain("ₕₑₗₗₒ ₂₀₂₆")).toBe("hello 2026");
  });

  it("ships 24 small/minimal OFL image fonts", () => {
    expect(SMALL_IMAGE_FONTS).toHaveLength(24);
    expect(new Set(SMALL_IMAGE_FONTS.map((f) => f.slug)).size).toBe(24);
    for (const font of SMALL_IMAGE_FONTS) {
      expect(font.licence).toBe("OFL");
      expect(font.weight).toBeLessThanOrEqual(600);
    }
  });
});
