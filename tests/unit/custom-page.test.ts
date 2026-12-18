import { describe, expect, it } from "vitest";
import { CUSTOM_FILTER_GROUPS, CUSTOM_STYLE_IDS } from "@/lib/custom/groups";
import { CUSTOM_BASE_ALPHABET_IDS } from "@/lib/custom/styles";
import { BUILDER_BASE_ALPHABET_IDS } from "@/lib/generators/custom-builder";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { CUSTOM_IMAGE_FONTS, FANCY_IMAGE_FONTS } from "@/components/CursiveImageFonts";

describe("Custom Style Generator page", () => {
  it("108 styles 3x36, registry 1759, unique outputs (Audit Part 2: duplicate Custom Alphabets removed)", () => {
    expect(CUSTOM_STYLE_IDS.length).toBe(108);
    expect(new Set(CUSTOM_STYLE_IDS).size).toBe(108);
    for (const g of CUSTOM_FILTER_GROUPS.slice(1, 4)) {
      expect(g.styleIds.length, g.id).toBe(36);
    }
    expect(CUSTOM_FILTER_GROUPS.at(-1)!.styleIds.length).toBe(11);
    expect(TEXT_STYLES.length).toBe(1759);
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
      expect(new Set(outputs).size, sample).toBe(108);
    }
    // Audit Part 2: the duplicate "Custom Alphabets" treatment and
    // Custom Plain are gone — no custom-alpha ids remain.
    expect(CUSTOM_STYLE_IDS.some((i) => i.startsWith("custom-alpha-"))).toBe(false);
    expect(getStyleById("custom-alpha-plain")).toBeUndefined();
    expect(getStyleById("custom-alpha-bold-script")).toBeUndefined();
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

  it("24 page-specific mixed image fonts (not the generic fancy set)", () => {
    expect(CUSTOM_IMAGE_FONTS.length).toBe(24);
    expect(new Set(CUSTOM_IMAGE_FONTS.map((f) => f.slug)).size).toBe(24);
    // Cross-family: several home folders, every entry carries its dir.
    expect(new Set(CUSTOM_IMAGE_FONTS.map((f) => f.dir)).size).toBeGreaterThan(3);
    expect(CUSTOM_IMAGE_FONTS.map((f) => f.slug)).not.toEqual(
      FANCY_IMAGE_FONTS.map((f) => f.slug),
    );
  });
});
