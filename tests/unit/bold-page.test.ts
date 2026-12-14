import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { BOLD_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("bold font generator page", () => {
  it("lists 38 bold styles, registry 181, all ids resolve", () => {
    const config = getStyleToolConfig("bold-font-generator");
    expect(config.styleIds).toHaveLength(38);
    expect(new Set(config.styleIds).size).toBe(38);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(181);
  });

  it("new bold styles transform exactly and preserve Urdu/emoji", () => {
    expect(getStyleById("star-bold")!.transform("Hi")).toBe("★ 𝐇𝐢 ★");
    expect(getStyleById("small-caps-bold-mix")!.transform("Bold Text")).toBe(
      "𝐁ᴏʟᴅ 𝐓ᴇxᴛ",
    );
    expect(getStyleById("bold-double-underline")!.transform("Hi")).toBe(
      "𝐇̳𝐢̳",
    );
    const urdu = getStyleById("bold-wavy")!.transform("محمد Hi 😀");
    expect(urdu).toContain("محمد");
    expect(urdu).toContain("😀");
    expect(urdu).not.toContain("م̰");
  });

  it("safe set is the 4 mathematical bold alphabets", () => {
    const safe = ["bold", "bold-sans", "bold-italic", "sans-bold-italic"];
    for (const id of safe) {
      expect(getStyleCompatibility(getStyleById(id)!).level).toBe("safe");
    }
    expect(
      getStyleCompatibility(getStyleById("bold-double-underline")!).level,
    ).toBe("risky");
  });

  it("has 24 bold image fonts with licences", () => {
    expect(BOLD_IMAGE_FONTS).toHaveLength(24);
    for (const font of BOLD_IMAGE_FONTS) {
      expect(font.licence).toMatch(/OFL|Apache/);
      expect(font.weight).toBeGreaterThanOrEqual(400);
    }
  });
});
