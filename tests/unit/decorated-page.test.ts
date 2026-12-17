import { describe, expect, it } from "vitest";
import { DECORATED_FILTER_GROUPS, DECORATED_STYLE_IDS } from "@/lib/decorated/groups";
import {
  betweenLetters,
  buildDecorated,
  DECOR_FRAMES,
  decorCounts,
  fitVerdicts,
} from "@/lib/decorated/decorated";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { DECORATED_IMAGE_FONTS } from "@/components/CursiveImageFonts";

describe("Decorated Text Generator page", () => {
  it("132 styles 6x22, registry 1795, unique outputs", () => {
    expect(DECORATED_STYLE_IDS.length).toBe(132);
    expect(new Set(DECORATED_STYLE_IDS).size).toBe(132);
    for (const g of DECORATED_FILTER_GROUPS.slice(1, 7)) {
      expect(g.styleIds.length, g.id).toBe(22);
    }
    expect(DECORATED_FILTER_GROUPS.at(-1)!.styleIds.length).toBe(12);
    expect(TEXT_STYLES.length).toBe(1795);
    for (const sample of ["Decorated Text", "Hello World 2026", "Hi BHRZ egho 019! 🔥"]) {
      const outputs = DECORATED_STYLE_IDS.map((id) => getStyleById(id)!.transform(sample));
      expect(new Set(outputs).size, sample).toBe(132);
    }
    // Whole-registry uniqueness on canonical sample (custom-alpha plain
    // presets intentionally match their base alphabets)
    const all = TEXT_STYLES.filter((s) => !s.id.startsWith("custom-alpha-")).map(
      (s) => s.transform("Hi BHRZ egho 019! 🔥"),
    );
    expect(new Set(all).size).toBe(all.length);
  });

  it("custom builder never double-wraps", () => {
    expect(buildDecorated("Hello", "꧁༺ ", " ༻꧂")).toBe("꧁༺ Hello ༻꧂");
    expect(buildDecorated("꧁༺ Hello ༻꧂", "꧁༺ ", " ༻꧂")).toBe("꧁༺ Hello ༻꧂");
    expect(buildDecorated("", "★ ", " ★")).toBe("");
    expect(buildDecorated("سلام", "★ ", " ★")).toBe("★ سلام ★");
  });

  it("between letters keeps Urdu intact", () => {
    expect(betweenLetters("Hello World", "★")).toBe("H★e★l★l★o W★o★r★l★d");
    expect(betweenLetters("سلام دنیا", "★")).toBe("سلام دنیا");
    expect(betweenLetters("Hello", "")).toBe("Hello");
  });

  it("frame library deduped, counts and fit verdicts", () => {
    const keys = DECOR_FRAMES.map((f) => `${f.prefix}|${f.suffix}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(DECOR_FRAMES.length).toBeGreaterThanOrEqual(36);
    const counts = decorCounts("꧁༺ Hello ༻꧂", "Hello");
    expect(counts.graphemes).toBe(11);
    expect(counts.frameCost).toBe(6);
    const fits = fitVerdicts("꧁༺ Hello ༻꧂");
    expect(fits.find((f) => f.id === "ff-name")!.fits).toBe(true);
    expect(fitVerdicts("x".repeat(30)).find((f) => f.id === "ff-name")!.fits).toBe(false);
  });

  it("24 image fonts", () => {
    expect(DECORATED_IMAGE_FONTS.length).toBe(24);
  });
});
