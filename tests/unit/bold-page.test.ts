import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { BOLD_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("bold font generator page", () => {
  it("lists 132 bold styles, registry 1626, all ids resolve", () => {
    const config = getStyleToolConfig("bold-font-generator");
    expect(config.styleIds).toHaveLength(132);
    expect(new Set(config.styleIds).size).toBe(132);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1626);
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

  it("v2 styles transform exactly, preserve Urdu/emoji, risky tagged", () => {
    expect(getStyleById("bold-caps")!.transform("Bold Text")).toBe("𝐁𝐎𝐋𝐃 𝐓𝐄𝐗𝐓");
    expect(getStyleById("circled-bold")!.transform("Hi")).toBe("𝐇⃝𝐢⃝");
    expect(getStyleById("royal-bold-italic")!.transform("Hi")).toBe("꧁༺ 𝑯𝒊 ༻꧂");
    for (const id of ["bold-sans-slash", "bold-script-wavy", "circled-bold"]) {
      const out = getStyleById(id)!.transform("محمد Hi 😀");
      expect(out).toContain("محمد");
      expect(out).toContain("😀");
      expect(getStyleCompatibility(getStyleById(id)!).level).toBe("risky");
    }
    expect(
      getStyleCompatibility(getStyleById("royal-bold-italic")!).level,
    ).toBe("risky");
    // Safe set unchanged: caps variants are not in the safe set
    expect(getStyleCompatibility(getStyleById("bold-caps")!).level).toBe(
      "usually",
    );
  });

  it("has 24 bold image fonts with licences", () => {
    expect(BOLD_IMAGE_FONTS).toHaveLength(24);
    for (const font of BOLD_IMAGE_FONTS) {
      expect(font.licence).toMatch(/OFL|Apache/);
      expect(font.weight).toBeGreaterThanOrEqual(400);
    }
  });
});
