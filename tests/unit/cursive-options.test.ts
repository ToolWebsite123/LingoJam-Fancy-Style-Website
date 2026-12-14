import { describe, expect, it } from "vitest";
import {
  ALL_CURSIVE_DECORATIONS,
  applyCursiveCase,
  applyCursiveDecoration,
  applyCursiveDigits,
  CURSIVE_DECORATION_CATEGORIES,
  CURSIVE_EXAMPLE_PRESETS,
} from "@/lib/cursive/cursiveOptions";
import { CURSIVE_IMAGE_FONTS } from "@/components/CursiveImageFonts";

describe("cursive decoration picker", () => {
  it("has 6 categories with 31 frames total", () => {
    expect(CURSIVE_DECORATION_CATEGORIES.map((c) => c.label)).toEqual([
      "Popular",
      "Royal",
      "Stars",
      "Flowers",
      "Hearts",
      "Lines",
    ]);
    expect(ALL_CURSIVE_DECORATIONS).toHaveLength(31);
    const ids = ALL_CURSIVE_DECORATIONS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("wraps styled text in the chosen frame", () => {
    expect(applyCursiveDecoration("𝓗𝓲", "royal-frame")).toBe("꧁༺ 𝓗𝓲 ༻꧂");
    expect(applyCursiveDecoration("𝓗𝓲", "flower")).toBe("✿ 𝓗𝓲 ✿");
    expect(applyCursiveDecoration("𝓗𝓲", "retro-wave")).toBe(
      "•´¯`•. 𝓗𝓲 .•´¯`•",
    );
  });

  it("passes through for none, unknown ids and empty text", () => {
    expect(applyCursiveDecoration("𝓗𝓲", "none")).toBe("𝓗𝓲");
    expect(applyCursiveDecoration("𝓗𝓲", "nope")).toBe("𝓗𝓲");
    expect(applyCursiveDecoration("", "flower")).toBe("");
  });
});

describe("cursive digits and case options", () => {
  it("maps digits to bold and double-struck sets", () => {
    expect(applyCursiveDigits("Est. 2026", "bold")).toBe("Est. 𝟐𝟎𝟐𝟔");
    expect(applyCursiveDigits("Est. 2026", "double-struck")).toBe(
      "Est. 𝟚𝟘𝟚𝟞",
    );
    expect(applyCursiveDigits("Est. 2026", "plain")).toBe("Est. 2026");
  });

  it("leaves non-digits (Urdu, emoji) untouched", () => {
    expect(applyCursiveDigits("محمد 🔥 7", "bold")).toBe("محمد 🔥 𝟕");
  });

  it("applies lowercase / uppercase / keep", () => {
    expect(applyCursiveCase("Hello World", "lowercase")).toBe("hello world");
    expect(applyCursiveCase("Hello World", "uppercase")).toBe("HELLO WORLD");
    expect(applyCursiveCase("Hello World", "keep")).toBe("Hello World");
  });
});

describe("cursive presets and image fonts", () => {
  it("offers the competitor example presets", () => {
    expect([...CURSIVE_EXAMPLE_PRESETS]).toEqual([
      "Love",
      "Olivia",
      "Thank you",
      "Happy Birthday",
      "Forever",
      "Emma",
    ]);
  });

  it("lists 24 open-licence image fonts", () => {
    expect(CURSIVE_IMAGE_FONTS).toHaveLength(24);
    expect(CURSIVE_IMAGE_FONTS.map((f) => f.name)).toContain("Great Vibes");
    expect(CURSIVE_IMAGE_FONTS.map((f) => f.name)).toContain(
      "Dancing Script",
    );
    for (const font of CURSIVE_IMAGE_FONTS) {
      expect(["OFL", "Apache 2.0"]).toContain(font.licence);
    }
  });
});
