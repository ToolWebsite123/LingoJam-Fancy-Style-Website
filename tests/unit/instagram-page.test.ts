import { describe, expect, it } from "vitest";
import { getStyleToolConfig } from "@/content/tools";
import { INSTAGRAM_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  BIO_LIMIT,
  BIO_TEMPLATES,
  bioLineWarning,
  bioUtf16Length,
  buildBioText,
  fixLineBreaks,
  usernameProblem,
} from "@/lib/instagram/bio";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("instagram font generator page", () => {
  it("lists 144 curated styles, registry 1795, unique outputs", () => {
    const config = getStyleToolConfig("instagram-fonts");
    expect(config.styleIds).toHaveLength(144);
    expect(new Set(config.styleIds).size).toBe(144);
    for (const id of config.styleIds) {
      expect(getStyleById(id), id).toBeDefined();
    }
    expect(TEXT_STYLES.length).toBe(1795);
    expect(config.seoTitle).toContain("144 Copy & Paste");
    expect(config.relatedToolUrls).toContain("/tiktok-fonts");
    for (const sample of ["Hello World 2026", "Hi BHRZ egho 019! 🔥"]) {
      const outputs = config.styleIds.map((id) =>
        getStyleById(id)!.transform(sample),
      );
      expect(new Set(outputs).size, sample).toBe(144);
    }
  });

  it("safe set is math alphanumeric; squared/zalgo/circled/upside-down risky", () => {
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
      "small-caps-spaced-all",
      "monospace-caps",
      "fullwidth-caps",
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
      "underline",
      "strikethrough",
      "subscript",
    ]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe(
        "risky",
      );
    }
  });

  it("new IG emoji-framed styles transform exactly", () => {
    expect(getStyleById("ig-camera-script")!.transform("Hi 123")).toBe(
      "📸 𝓗𝓲 123 📸",
    );
    expect(getStyleById("ig-star-bio")!.transform("Hi 123")).toBe(
      "⭐ 𝗛𝗶 𝟭𝟮𝟯 ⭐",
    );
  });

  it("bio builder counts true styled UTF-16 length against 150", () => {
    const lines = [
      { id: "1", text: "Digital Creator", styleId: "bold-script" },
      { id: "2", text: "dm for collabs", styleId: "small-text" },
    ];
    const bio = buildBioText(lines);
    expect(bio).toContain("\n");
    // Styled astral letters count double: longer than the plain text.
    expect(bioUtf16Length(lines)).toBe(bio.length);
    expect(bioUtf16Length(lines)).toBeGreaterThan(
      "Digital Creator\ndm for collabs".length,
    );
    expect(bioUtf16Length(lines)).toBeLessThanOrEqual(BIO_LIMIT);
    expect(bioLineWarning("squared")).toContain("⚠️");
    expect(bioLineWarning("bold-sans")).toBeNull();
  });

  it("ships 12 templates whose lines all resolve to real styles", () => {
    expect(BIO_TEMPLATES).toHaveLength(12);
    expect(BIO_TEMPLATES.map((t) => t.label)).toEqual([
      "Aesthetic",
      "Cute",
      "Attitude",
      "Minimal",
      "Creator",
      "Gamer",
      "Fitness",
      "Travel",
      "Foodie",
      "Student",
      "Photographer",
      "Business",
    ]);
    for (const template of BIO_TEMPLATES) {
      for (const line of template.lines) {
        expect(getStyleById(line.styleId), line.styleId).toBeDefined();
      }
      const asLines = template.lines.map((line, i) => ({
        id: String(i),
        ...line,
      }));
      expect(bioUtf16Length(asLines), template.id).toBeLessThanOrEqual(
        BIO_LIMIT,
      );
    }
  });

  it("line-break fixer inserts invisible separator on blank lines", () => {
    expect(fixLineBreaks("hello\n\nworld")).toBe("hello\nㅤ\nworld");
    expect(fixLineBreaks("one line")).toBe("one line");
  });

  it("username guidance rejects styled and uppercase handles", () => {
    expect(usernameProblem("your.username")).toBeNull();
    expect(usernameProblem("𝓎𝑜𝓊𝓇.𝓃𝒶𝓂𝑒")).toContain("plain letters");
    expect(usernameProblem("YourName")).toContain("lowercase");
  });

  it("ships 24 aesthetic/script/display image fonts", () => {
    expect(INSTAGRAM_IMAGE_FONTS).toHaveLength(24);
    expect(new Set(INSTAGRAM_IMAGE_FONTS.map((f) => f.slug)).size).toBe(24);
    for (const font of INSTAGRAM_IMAGE_FONTS) {
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
    const names = INSTAGRAM_IMAGE_FONTS.map((f) => f.name);
    expect(names).toContain("Great Vibes");
    expect(names).toContain("Lobster");
    expect(names).toContain("Bebas Neue");
  });
});
