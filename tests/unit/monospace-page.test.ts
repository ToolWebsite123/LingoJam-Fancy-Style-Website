import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { MONOSPACE_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { alignTable, buildMarkupOutputs } from "@/lib/monospace/markup";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { normalizeFancyUnicodeToPlain } from "@/lib/unicode/utilities";

describe("monospace font generator page", () => {
  it("lists 130 monospace/fullwidth styles, registry 1052, unique outputs", () => {
    const config = getStyleToolConfig("monospace-font-generator");
    expect(config.styleIds).toHaveLength(130);
    expect(new Set(config.styleIds).size).toBe(130);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1052);
    expect(config.seoTitle).toContain("130 Copy & Paste");
    expect(config.relatedToolUrls).toContain("/discord-fonts");
    for (const sample of ["Hello World 2026", "Hi BHRZ egho 019! 🔥"]) {
      const outputs = config.styleIds.map((id) =>
        getStyleById(id)!.transform(sample),
      );
      expect(new Set(outputs).size, sample).toBe(130);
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

  it("markup outputs wrap Discord/WhatsApp/Markdown/HTML correctly", () => {
    const outputs = buildMarkupOutputs("hello <world> & all");
    const byId = Object.fromEntries(outputs.map((o) => [o.id, o.value]));
    expect(byId.discord).toBe("```\nhello <world> & all\n```");
    expect(byId.whatsapp).toBe("```hello <world> & all```");
    expect(byId.markdown).toBe("`hello <world> & all`");
    expect(byId.html).toBe(
      "<code>hello &lt;world&gt; &amp; all</code>",
    );
  });

  it("table aligner pads comma lines into aligned columns", () => {
    expect(alignTable("Name, Score\nAli, 95\nSara, 100")).toBe(
      "Name | Score\n-----+------\nAli  | 95\nSara | 100",
    );
    expect(alignTable("")).toBe("");
    expect(alignTable("a,b,c\n1,2")).toBe("a   | b   | c\n----+-----+----\n1   | 2");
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
