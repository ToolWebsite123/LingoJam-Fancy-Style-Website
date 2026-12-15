import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { ITALIC_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("italic font generator page", () => {
  it("lists 126 italic styles, registry 1064, all ids resolve", () => {
    const config = getStyleToolConfig("italic-font-generator");
    expect(config.styleIds).toHaveLength(126);
    expect(new Set(config.styleIds).size).toBe(126);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1064);
    expect(config.seoTitle).toContain("126 Copy & Paste Styles");
  });

  it("safe set is the 4 mathematical italic alphabets", () => {
    for (const id of ["italic", "sans-italic", "bold-italic", "sans-bold-italic"]) {
      expect(getStyleCompatibility(getStyleById(id)!).level).toBe("safe");
    }
    expect(getStyleCompatibility(getStyleById("italic-underline")!).level).toBe("risky");
    expect(getStyleCompatibility(getStyleById("wing-italic")!).level).toBe("risky");
  });

  it("new italic styles transform exactly and preserve Urdu/emoji", () => {
    expect(getStyleById("italic")!.transform("Hi")).toBe("𝐻𝑖");
    expect(getStyleById("italic")!.transform("the")).toBe("𝑡ℎ𝑒");
    expect(getStyleById("quote-italic")!.transform("Hi")).toBe("❝ 𝐻𝑖 ❞");
    expect(getStyleById("italic-caps")!.transform("Hi")).toBe("𝐻𝐼");
    const urdu = getStyleById("italic-wavy")!.transform("محمد Hi 😀");
    expect(urdu).toContain("محمد");
    expect(urdu).toContain("😀");
    expect(urdu).not.toContain("م̰");
  });

  it("has 24 italic image fonts, all italic style + OFL", () => {
    expect(ITALIC_IMAGE_FONTS).toHaveLength(24);
    for (const font of ITALIC_IMAGE_FONTS) {
      expect(font.style).toBe("italic");
      expect(font.licence).toBe("OFL");
    }
  });
});
