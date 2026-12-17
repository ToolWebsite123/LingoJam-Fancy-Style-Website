import { describe, expect, it } from "vitest";
import { CUSTOM_FILTER_GROUPS, CUSTOM_STYLE_IDS } from "@/lib/custom/groups";
import { CUSTOM_BASE_ALPHABET_IDS } from "@/lib/custom/styles";
import { BUILDER_BASE_ALPHABET_IDS } from "@/lib/generators/custom-builder";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { FANCY_IMAGE_FONTS } from "@/components/CursiveImageFonts";

describe("Custom Style Generator page", () => {
  it("144 styles 4x36, registry 1795, unique outputs", () => {
    expect(CUSTOM_STYLE_IDS.length).toBe(144);
    expect(new Set(CUSTOM_STYLE_IDS).size).toBe(144);
    for (const g of CUSTOM_FILTER_GROUPS.slice(1, 5)) {
      expect(g.styleIds.length, g.id).toBe(36);
    }
    expect(CUSTOM_FILTER_GROUPS.at(-1)!.styleIds.length).toBe(12);
    expect(TEXT_STYLES.length).toBe(1795);
    for (const id of CUSTOM_STYLE_IDS) {
      expect(getStyleById(id), id).toBeTruthy();
      expect(getStyleById(id)!.slug).toBe("/custom-style-builder");
    }
    for (const sample of [
      "Player One",
      "Hello World 2026",
      "Hi BHRZ egho 019! 🔥",
    ]) {
      const outputs = CUSTOM_STYLE_IDS.map((id) =>
        getStyleById(id)!.transform(sample),
      );
      expect(new Set(outputs).size, sample).toBe(144);
    }
    // Whole-registry uniqueness on canonical sample
    const all = TEXT_STYLES.map((s) => s.transform("Hi BHRZ egho 019! 🔥"));
    expect(new Set(all).size).toBe(all.length);
  });

  it("base alphabets match the old builder's 36", () => {
    expect(CUSTOM_BASE_ALPHABET_IDS.length).toBe(36);
    expect(new Set(CUSTOM_BASE_ALPHABET_IDS)).toEqual(
      new Set(BUILDER_BASE_ALPHABET_IDS),
    );
  });

  it("empty input stays empty; Urdu/emoji survive decoration", () => {
    for (const id of CUSTOM_STYLE_IDS) {
      expect(getStyleById(id)!.transform("")).toBe("");
      // Upside-down/mirror bases reverse the line by design.
      if (!id.includes("upside-down") && !id.includes("mirror-text")) {
        expect(getStyleById(id)!.transform("سلام 🔥")).toContain("سلام");
      }
      expect(getStyleById(id)!.transform("سلام 🔥")).toContain("🔥");
    }
  });

  it("24 image fonts (fancy set, same as old builder)", () => {
    expect(FANCY_IMAGE_FONTS.length).toBe(24);
  });
});
