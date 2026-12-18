import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { MONOSPACE_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { normalizeFancyUnicodeToPlain } from "@/lib/unicode/utilities";

describe("monospace font generator page", () => {
  it("lists 155 monospace/fullwidth styles, registry 1759, unique outputs", () => {
    const config = getStyleToolConfig("monospace-font-generator");
    expect(config.styleIds).toHaveLength(155);
    expect(new Set(config.styleIds).size).toBe(155);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1759);
    expect(config.seoTitle).toContain("155 Copy & Paste");
    expect(config.relatedToolUrls).toContain("/discord-fonts");
    for (const sample of ["Hello World 2026", "Hi BHRZ egho 019! 🔥"]) {
      const outputs = config.styleIds.map((id) =>
        getStyleById(id)!.transform(sample),
      );
      expect(new Set(outputs).size, sample).toBe(155);
    }
  });

  it("digits convert in monospace and fullwidth; labels are honest", () => {
    expect(getStyleById("monospace")!.transform("Mono Test 123")).toBe(
      "𝙼𝚘𝚗𝚘 𝚃𝚎𝚜𝚝 𝟷𝟸𝟹",
    );
    expect(getStyleById("fullwidth")!.transform("Mono Test 123")).toBe(
      "Ｍｏｎｏ　Ｔｅｓｔ　１２３",
    );
    expect(getStyleById("monospace-caps")!.transform("Mono 123")).toBe(
      "𝙼𝙾𝙽𝙾 𝟷𝟸𝟹",
    );
    const config = getStyleToolConfig("monospace-font-generator");
    for (const id of config.styleIds) {
      expect(getStyleById(id)!.name.toLowerCase(), id).not.toContain("bold");
      expect(getStyleById(id)!.name.toLowerCase(), id).not.toContain(
        "italic",
      );
    }
  });

  it("new terminal/code styles are exact and not marked safe", () => {
    expect(getStyleById("monospace-chevron-prompt")!.transform("dev 2026")).toBe("❯ 𝚍𝚎𝚟 𝟸𝟶𝟸𝟼");
    expect(getStyleById("monospace-env-var")!.transform("dev 2026")).toBe("${𝚍𝚎𝚟 𝟸𝟶𝟸𝟼}");
    expect(getStyleById("monospace-function-call")!.transform("dev")).toBe("𝚍𝚎𝚟()");
    expect(getStyleById("monospace-caps-dash-join")!.transform("dev 2026")).toBe("𝙳-𝙴-𝚅 𝟸-𝟶-𝟸-𝟼");
    expect(getStyleById("monospace-comment-lowercase")!.transform("Dev 2026")).toBe("// 𝚍𝚎𝚟 𝟸𝟶𝟸𝟼");
    for (const id of ["monospace-chevron-prompt", "monospace-double-box-frame", "monospace-asterisk-join"]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("usually");
    }
    const config = getStyleToolConfig("monospace-font-generator");
    expect(config.seoDescription).not.toContain("markup");
    expect(config.intro).not.toContain("markup");
  });

  it("safe set is plain mono/fullwidth; combining marks are risky", () => {
    for (const id of [
      "monospace",
      "monospace-caps",
      "monospace-lowercase",
      "monospace-spaced",
      "monospace-sentence",
      "monospace-title",
      "fullwidth",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
    }
    for (const id of [
      "monospace-underline",
      "monospace-boxed-square",
      "fullwidth-strike",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe(
        "risky",
      );
    }
  });



  it("Urdu and emoji pass through; decoder restores plain text", () => {
    const config = getStyleToolConfig("monospace-font-generator");
    for (const id of config.styleIds) {
      const out = getStyleById(id)!.transform("سلام دنیا 🔥");
      expect(
        out.normalize("NFD").replace(/[\u0300-\u036f\u20d0-\u20ff]/g, ""),
        id,
      ).toContain("سلام دنیا");
      expect(out, id).toContain("🔥");
    }
    expect(normalizeFancyUnicodeToPlain("𝙼𝚘𝚗𝚘 𝚃𝚎𝚜𝚝 𝟷𝟸𝟹")).toBe(
      "Mono Test 123",
    );
    expect(normalizeFancyUnicodeToPlain("Ｍｏｎｏ　Ｔｅｓｔ　１２３")).toBe(
      "Mono Test 123",
    );
  });

  it("ships 24 real monospace OFL image fonts", () => {
    expect(MONOSPACE_IMAGE_FONTS).toHaveLength(24);
    expect(new Set(MONOSPACE_IMAGE_FONTS.map((f) => f.slug)).size).toBe(24);
    for (const font of MONOSPACE_IMAGE_FONTS) {
      expect(font.licence).toBe("OFL");
    }
    const names = MONOSPACE_IMAGE_FONTS.map((f) => f.name);
    expect(names).toContain("JetBrains Mono");
    expect(names).toContain("VT323");
    expect(names).not.toContain("Ubuntu Mono");
  });
});
