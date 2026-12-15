import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { GOTHIC_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("gothic & old english font generator page", () => {
  it("lists 126 gothic styles, registry 1626, all ids resolve", () => {
    const config = getStyleToolConfig("gothic-font-generator");
    expect(config.styleIds).toHaveLength(126);
    expect(new Set(config.styleIds).size).toBe(126);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1626);
    expect(config.seoTitle).toContain("126 Old English Text Styles");
    expect(config.seoTitle).toContain("Old English");
  });

  it("safe set is bold-fraktur glyphs only; fraktur/line marks are not safe", () => {
    for (const id of [
      "bold-fraktur",
      "spaced-bold-gothic",
      "bold-gothic-caps",
      "bold-gothic-lowercase",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).not.toBe(
        "risky",
      );
    }
    expect(getStyleCompatibility(getStyleById("gothic-wavy")!).level).toBe(
      "risky",
    );
    expect(getStyleCompatibility(getStyleById("royal-gothic")!).level).toBe(
      "risky",
    );
  });

  it("transforms exactly, letterlike capitals complete, Urdu/emoji preserved", () => {
    expect(getStyleById("gothic")!.transform("Rich")).toBe("ℜ𝔦𝔠𝔥");
    expect(getStyleById("bold-fraktur")!.transform("Dark")).toBe("𝕯𝖆𝖗𝖐");
    expect(getStyleById("alternating-gothic")!.transform("Gothic")).toBe(
      "𝔊𝖔𝔱𝖍𝔦𝖈",
    );
    expect(getStyleById("cross-gothic")!.transform("Hi")).toBe("✝ ℌ𝔦 ✝");
    const urdu = getStyleById("gothic-wavy")!.transform("محمد Hi 😀");
    expect(urdu).toContain("محمد");
    expect(urdu).toContain("😀");
    expect(urdu).not.toContain("م̰");
    const underlined = getStyleById("gothic-underline")!.transform("محمد Hi");
    expect(underlined).toContain("محمد");
    expect(underlined).not.toContain("م̲");
  });

  it("has 24 gothic image fonts with OFL/Apache licences", () => {
    expect(GOTHIC_IMAGE_FONTS).toHaveLength(24);
    for (const font of GOTHIC_IMAGE_FONTS) {
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
    expect(GOTHIC_IMAGE_FONTS[0]!.name).toBe("UnifrakturMaguntia");
  });
});
