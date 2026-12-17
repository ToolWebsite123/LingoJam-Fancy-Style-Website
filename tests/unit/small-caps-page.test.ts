import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { SMALL_CAPS_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { applyCursiveDigits } from "@/lib/cursive/cursiveOptions";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { normalizeFancyUnicodeToPlain } from "@/lib/unicode/utilities";

describe("small caps generator page", () => {
  it("lists 128 small caps styles, registry 1795, all ids resolve, outputs unique", () => {
    const config = getStyleToolConfig("small-caps-generator");
    expect(config.styleIds).toHaveLength(128);
    expect(new Set(config.styleIds).size).toBe(128);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1795);
    expect(config.seoTitle).toContain("128 Copy & Paste Small Capital Styles");
    expect(config.relatedToolUrls).toContain("/small-text-generator");
    for (const sample of ["Hello World 2026", "Hi BHRZ egho 019! 🔥"]) {
      const outputs = config.styleIds.map((id) =>
        getStyleById(id)!.transform(sample),
      );
      expect(new Set(outputs).size, sample).toBe(128);
    }
  });

  it("best mapping is consistent: ꜱ…ǫǫxxꜰꜰ, keep-capitals keeps uppercase", () => {
    expect(getStyleById("small-text")!.transform("Small Caps 123 QqXxFf")).toBe(
      "ꜱᴍᴀʟʟ ᴄᴀᴘꜱ 123 ǫǫxxꜰꜰ",
    );
    expect(getStyleById("small-caps")!.transform("Small Caps 123 QqXxFf")).toBe(
      "Sᴍᴀʟʟ Cᴀᴘꜱ 123 QǫXxFꜰ",
    );
    expect(getStyleById("small-caps-sentence")!.transform("hello world")).toBe(
      "Hᴇʟʟᴏ ᴡᴏʀʟᴅ",
    );
    expect(getStyleById("small-caps-title")!.transform("hello world")).toBe(
      "Hᴇʟʟᴏ · Wᴏʀʟᴅ",
    );
  });

  it("digits stay plain in styles; super/sub digit variants + Decorate modes work", () => {
    expect(getStyleById("small-text")!.transform("Est 2026")).toBe("ᴇꜱᴛ 2026");
    expect(
      getStyleById("small-caps-superscript-digits")!.transform("Est 2026"),
    ).toBe("ᴇꜱᴛ ²⁰²⁶");
    expect(
      getStyleById("small-caps-subscript-digits")!.transform("Est 2026"),
    ).toBe("ᴇꜱᴛ ₂₀₂₆");
    expect(applyCursiveDigits("ᴇꜱᴛ 2026", "superscript")).toBe("ᴇꜱᴛ ²⁰²⁶");
    expect(applyCursiveDigits("ᴇꜱᴛ 2026", "subscript")).toBe("ᴇꜱᴛ ₂₀₂₆");
  });

  it("safe set is plain small caps; combining marks and royal wings are risky", () => {
    for (const id of [
      "small-text",
      "small-caps",
      "small-caps-spaced-all",
      "aesthetic-spaced",
      "small-caps-sentence",
      "small-caps-title",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
    }
    for (const id of [
      "small-caps-underline",
      "small-caps-boxed-square",
      "small-caps-circled",
      "royal-small-caps",
      "royal-keep-capitals",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
    }
  });

  it("Urdu and emoji pass through every style; decoder restores plain text", () => {
    const config = getStyleToolConfig("small-caps-generator");
    for (const id of config.styleIds) {
      const out = getStyleById(id)!.transform("سلام دنیا 🔥");
      expect(
        out.normalize("NFD").replace(/[\u0300-\u036f\u20d0-\u20ff]/g, ""),
        id,
      ).toContain("سلام دنیا");
      expect(out, id).toContain("🔥");
    }
    expect(normalizeFancyUnicodeToPlain("ꜱᴍᴀʟʟ ᴄᴀᴘꜱ")).toBe("small caps");
  });

  it("ships 24 caps/elegant OFL image fonts", () => {
    expect(SMALL_CAPS_IMAGE_FONTS).toHaveLength(24);
    expect(new Set(SMALL_CAPS_IMAGE_FONTS.map((f) => f.slug)).size).toBe(24);
    for (const font of SMALL_CAPS_IMAGE_FONTS) {
      expect(font.licence).toBe("OFL");
    }
    expect(SMALL_CAPS_IMAGE_FONTS.map((f) => f.name)).toContain("Cinzel");
    expect(SMALL_CAPS_IMAGE_FONTS.map((f) => f.name)).toContain("IM Fell English");
  });
});
