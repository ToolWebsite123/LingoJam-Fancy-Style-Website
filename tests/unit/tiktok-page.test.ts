import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { TIKTOK_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  applyCaptionTemplate,
  buildTikTokBioText,
  dualCount,
  limitStatus,
  sanitizeTikTokUsername,
  tikTokUsernameProblem,
  TIKTOK_BIO_LIMIT,
  TIKTOK_BIO_TEMPLATES,
  TIKTOK_CAPTION_TEMPLATES,
} from "@/lib/tiktok/tiktok";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("tiktok font generator page", () => {
  it("lists 132 curated styles, registry unchanged 1064, unique outputs", () => {
    const config = getStyleToolConfig("tiktok-fonts");
    expect(config.styleIds).toHaveLength(132);
    expect(new Set(config.styleIds).size).toBe(132);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1064);
    expect(config.seoTitle).toContain("132 Copy & Paste");
    expect(config.relatedToolUrls).toContain("/instagram-fonts");
    expect(config.relatedToolUrls).toContain("/discord-fonts");
    for (const sample of ["Hello World 2026", "Hi BHRZ egho 019! 🔥"]) {
      const outputs = config.styleIds.map((id) =>
        getStyleById(id)!.transform(sample),
      );
      expect(new Set(outputs).size, sample).toBe(132);
    }
  });

  it("safe set honest; enclosed/zalgo/regional/upside-down risky", () => {
    for (const id of [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "sans-italic",
      "sans-bold-italic",
      "clean-sans",
      "small-caps",
      "small-text",
      "aesthetic-spaced",
      "monospace",
      "fullwidth",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe(
        "safe",
      );
    }
    for (const id of [
      "squared",
      "negative-circle",
      "negative-squared",
      "regional-indicator",
      "zalgo",
      "upside-down",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe(
        "risky",
      );
    }
  });

  it("12 bio templates fit the 80 limit even in UTF-16 units", () => {
    expect(TIKTOK_BIO_TEMPLATES).toHaveLength(12);
    for (const template of TIKTOK_BIO_TEMPLATES) {
      const text = buildTikTokBioText(
        template.lines.map((line, index) => ({
          id: `${template.id}-${index}`,
          ...line,
        })),
      );
      expect(text.length, template.id).toBeLessThanOrEqual(TIKTOK_BIO_LIMIT);
      expect([...text].length, template.id).toBeLessThanOrEqual(
        TIKTOK_BIO_LIMIT,
      );
    }
  });

  it("dual counting is honest: visible vs UTF-16, uncertain band labelled", () => {
    // Mathematical bold letters are astral: 4 visible, 8 UTF-16 units.
    expect(dualCount("𝗧𝗶𝗸𝗧")).toEqual({ visible: 4, utf16: 8 });
    expect(dualCount("plain")).toEqual({ visible: 5, utf16: 5 });
    expect(limitStatus("𝗧𝗶𝗸𝗧", 8)).toBe("fits");
    expect(limitStatus("𝗧𝗶𝗸𝗧", 6)).toBe("uncertain");
    expect(limitStatus("𝗧𝗶𝗸𝗧", 3)).toBe("over");
  });

  it("username sanitizer produces valid 2-24 handles, no trailing period", () => {
    expect(sanitizeTikTokUsername("@My Cool.Name!")).toBe("my_cool.name");
    expect(sanitizeTikTokUsername("Shadow Fox 07")).toBe("shadow_fox_07");
    expect(sanitizeTikTokUsername("..hello..world..")).toBe("hello.world");
    expect(sanitizeTikTokUsername("𝓯𝓪𝓷𝓬𝔂.name")).toBe("name");
    expect(sanitizeTikTokUsername("a".repeat(30))).toHaveLength(24);
    expect(sanitizeTikTokUsername(`${"a".repeat(23)}.bc`)).toBe(
      "a".repeat(23),
    );
    expect(tikTokUsernameProblem("valid.name_1")).toBeNull();
    expect(tikTokUsernameProblem("ends.")).toContain("period");
    expect(tikTokUsernameProblem("𝓯𝓪𝓷𝓬𝔂")).toContain("Styled");
    expect(tikTokUsernameProblem("a")).toContain("at least 2");
    expect(tikTokUsernameProblem("a".repeat(25))).toContain("max 24");
  });

  it("10 caption templates apply the shared text", () => {
    expect(TIKTOK_CAPTION_TEMPLATES).toHaveLength(10);
    for (const template of TIKTOK_CAPTION_TEMPLATES) {
      const applied = applyCaptionTemplate(template, "my new dance");
      expect(applied, template.id).toContain("my new dance");
      expect(applied, template.id).not.toContain("{text}");
    }
    expect(applyCaptionTemplate(TIKTOK_CAPTION_TEMPLATES[0]!, "")).toContain(
      "new video live",
    );
  });

  it("24 image fonts, files self-hosted in public/fonts/tiktok", () => {
    expect(TIKTOK_IMAGE_FONTS).toHaveLength(24);
    for (const font of TIKTOK_IMAGE_FONTS) {
      expect(
        existsSync(
          join(process.cwd(), "public", "fonts", "tiktok", `${font.slug}.woff2`),
        ),
        font.slug,
      ).toBe(true);
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
  });
});
