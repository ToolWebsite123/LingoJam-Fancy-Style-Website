import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MVP_TOOL_PAGES } from "@/content/tools/mvp-tools";
import { UPSIDE_DOWN_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  UPSIDE_DOWN_FILTER_GROUPS,
  UPSIDE_DOWN_STYLE_IDS,
} from "@/lib/upsidedown/groups";
import {
  decodeTransformed,
  flipAlphabet,
  flipBack,
  flipEachWord,
  flipInPlace,
  flipText,
  mirrorText,
} from "@/lib/upsidedown/upsidedown";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("upside down text generator page", () => {
  it("132 styles 6x22, registry 1759, unique outputs", () => {
    expect(UPSIDE_DOWN_STYLE_IDS).toHaveLength(132);
    expect(new Set(UPSIDE_DOWN_STYLE_IDS).size).toBe(132);
    for (const id of UPSIDE_DOWN_STYLE_IDS)
      expect(getStyleById(id), id).toBeDefined();
    expect(TEXT_STYLES.length).toBe(1759);
    const groups = UPSIDE_DOWN_FILTER_GROUPS.filter(
      (g) => g.id !== "all" && g.id !== "safe",
    );
    expect(groups.map((g) => g.id)).toEqual([
      "true-flip",
      "mirror",
      "backwards",
      "decorated",
      "framed",
      "fancy-flip",
    ]);
    for (const g of groups) expect(g.styleIds, g.id).toHaveLength(22);
    expect(MVP_TOOL_PAGES["upside-down-text"].styleIds).toHaveLength(132);
    expect(MVP_TOOL_PAGES["upside-down-text"].seoTitle).toContain("132");
    for (const sample of ["Hello World 2026", "Glowing Breeze 123", "Big BHRZ eglo 239!"]) {
      const out = UPSIDE_DOWN_STYLE_IDS.map(
        (id) => getStyleById(id)!.transform(sample),
      );
      expect(new Set(out).size, sample).toBe(132);
    }
  });

  it("correct reversal, digits and punctuation", () => {
    expect(flipText("Hello World 123", "safe")).toBe("ƐᄅƖ plɹoM ollǝH");
    expect(flipText("Hello World 123", "closest")).toBe("↋↊Ɩ pꞁɹoM oꞁꞁǝH");
    expect(flipText("Hi!?", "safe")).toBe("¿¡ᴉH");
    expect(flipText("a.b,c", "safe")).toBe("ɔ'q˙ɐ");
    expect(flipText("(test) [ok]", "safe")).toBe("[ʞo] (ʇsǝʇ)");
    expect(flipInPlace("Hello", "safe")).toBe("Hǝllo");
    expect(flipEachWord("Hello World", "safe")).toBe("ollǝH plɹoM");
    expect(mirrorText("Hello World 123")).toBe("ƐƧƖ blɿoW ollɘH");
  });

  it("flip-back round-trips safe and closest, digits/punct included", () => {
    for (const set of ["safe", "closest"] as const) {
      for (const sample of [
        "Hello World 123",
        "Hi, world! How? 3.14",
        "Shadow Fox 07",
        "abc XYZ 609",
      ]) {
        expect(flipBack(flipText(sample, set)), `${set} ${sample}`).toBe(sample);
      }
    }
    // Other tools' glyphs decode too.
    expect(flipBack("ƐᄅƖ plɹoM ollǝH")).toBe("Hello World 123");
    expect(decodeTransformed("321 dlroW olleH", "reverse")).toBe("Hello World 123");
    expect(decodeTransformed(mirrorText("Hello"), "mirror")).toBe("Hello");
  });

  it("alphabet copy strings are in correct a-z order, not reversed", () => {
    const safe = flipAlphabet("safe");
    expect(safe.lower.startsWith("ɐqɔpǝ")).toBe(true);
    expect(safe.lower).toHaveLength(26);
    expect(safe.upper).toHaveLength(26);
    expect(safe.digits).toBe("0ƖᄅƐㄣϛ9ㄥ86");
    expect(flipAlphabet("closest").digits).toBe("0Ɩ↊↋ㄣϛ9ㄥ86");
  });

  it("safe only 12 honest; closest/combining risky", () => {
    const safe = UPSIDE_DOWN_FILTER_GROUPS.find((g) => g.id === "safe")!;
    expect(safe.styleIds).toHaveLength(12);
    for (const id of safe.styleIds)
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
    for (const id of ["upside-down", "flip-in-place", "flip-underline", "flip-wing-frame"])
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
  });

  it("24 image fonts self-hosted", () => {
    expect(UPSIDE_DOWN_IMAGE_FONTS).toHaveLength(24);
    for (const font of UPSIDE_DOWN_IMAGE_FONTS) {
      expect(
        existsSync(join(process.cwd(), "public/fonts/upsidedown", `${font.slug}.woff2`)),
        font.slug,
      ).toBe(true);
    }
  });
});
