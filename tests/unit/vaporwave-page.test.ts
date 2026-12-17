import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PHASE3_TOOL_PAGES } from "@/content/tools/phase3-tools";
import { VAPORWAVE_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  VAPORWAVE_FILTER_GROUPS,
  VAPORWAVE_STYLE_IDS,
} from "@/lib/vaporwave/groups";
import {
  applyVaporCase,
  KATAKANA_WORDS,
  platformVerdict,
  toFullwidthText,
  VAPOR_FRAMES,
  VAPOR_PLATFORMS,
  vaporCounts,
  vaporwaveText,
} from "@/lib/vaporwave/vaporwave";
import { buildSvg } from "@/lib/image/svgExport";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("vaporwave text generator page", () => {
  it("132 styles 6x22, registry 1795, unique outputs", () => {
    expect(VAPORWAVE_STYLE_IDS).toHaveLength(132);
    expect(new Set(VAPORWAVE_STYLE_IDS).size).toBe(132);
    for (const id of VAPORWAVE_STYLE_IDS)
      expect(getStyleById(id), id).toBeDefined();
    expect(TEXT_STYLES.length).toBe(1795);
    const groups = VAPORWAVE_FILTER_GROUPS.filter(
      (g) => g.id !== "all" && g.id !== "safe",
    );
    expect(groups.map((g) => g.id)).toEqual([
      "fullwidth",
      "spaced",
      "aesthetic",
      "japanese",
      "decorated",
      "framed",
    ]);
    for (const g of groups) expect(g.styleIds, g.id).toHaveLength(22);
    expect(
      PHASE3_TOOL_PAGES["vaporwave-text-generator"].styleIds,
    ).toHaveLength(132);
    expect(PHASE3_TOOL_PAGES["vaporwave-text-generator"].seoTitle).toContain(
      "132",
    );
    for (const sample of [
      "Hello World 2026",
      "Aesthetic Dream 123",
      "Big BHRZ eglo 239!",
    ]) {
      const out = VAPORWAVE_STYLE_IDS.map(
        (id) => getStyleById(id)!.transform(sample),
      );
      expect(new Set(out).size, sample).toBe(132);
    }
  });

  it("spacing slider levels differ and word gaps stay wider than letter gaps", () => {
    const levels = [0, 1, 2, 3, 4].map((spacing) =>
      vaporwaveText("Hi there", { spacing }),
    );
    expect(new Set(levels).size).toBe(5);
    expect(levels[0]).toBe("Ｈｉ　 ｔｈｅｒｅ");
    expect(levels[1]).toBe("Ｈ ｉ　  ｔ ｈ ｅ ｒ ｅ");
    // Word boundary never collapses: ideographic space marks it.
    for (const out of levels) expect(out).toContain("　");
    expect(vaporwaveText("Aesthetic Dream 123", { spacing: 1 })).toContain(
      "１ ２ ３",
    );
  });

  it("case control and fullwidth digits/punctuation", () => {
    expect(applyVaporCase("aesthetic dream", "upper")).toBe("AESTHETIC DREAM");
    expect(applyVaporCase("AESTHETIC DREAM", "lower")).toBe("aesthetic dream");
    expect(applyVaporCase("aesthetic dream", "title")).toBe("Aesthetic Dream");
    expect(toFullwidthText("Hi 123!")).toBe("Ｈｉ　１２３！");
    expect(vaporwaveText("سلام دنیا", { spacing: 2 })).toBe("سلام دنیا");
  });

  it("katakana picker words are real with romaji and meanings; frames include shade blocks", () => {
    expect(KATAKANA_WORDS).toHaveLength(18);
    for (const word of KATAKANA_WORDS) {
      expect(word.katakana.length).toBeGreaterThan(0);
      expect(word.romaji.length).toBeGreaterThan(0);
      expect(word.meaning.length).toBeGreaterThan(0);
    }
    expect(KATAKANA_WORDS.find((w) => w.id === "neon")?.katakana).toBe("ネオン");
    expect(KATAKANA_WORDS.find((w) => w.id === "vaporwave")?.meaning).toBe(
      "vaporwave",
    );
    const shade = VAPOR_FRAMES.find((f) => f.id === "shade");
    expect(shade?.wrap[0]).toContain("░▒▓");
  });

  it("counts and platform fit verdicts (X weighted counts fullwidth double)", () => {
    const counts = vaporCounts("Ｈｉ");
    expect(counts.visible).toBe(2);
    expect(counts.utf16).toBe(2);
    expect(counts.xWeighted).toBe(4);
    expect(vaporCounts("Hi").xWeighted).toBe(2);
    const xName = VAPOR_PLATFORMS.find((p) => p.id === "x-name")!;
    expect(platformVerdict(vaporCounts("Ｈ ｉ"), xName).fits).toBe(true);
    const long = vaporwaveText("aesthetic dream midnight drive paradise", {
      spacing: 2,
    });
    const tiktokName = VAPOR_PLATFORMS.find((p) => p.id === "tiktok-name")!;
    expect(platformVerdict(vaporCounts(long), tiktokName).fits).toBe(false);
    expect(VAPOR_PLATFORMS.length).toBeGreaterThanOrEqual(8);
  });

  it("safe only is the honest 12; risky frames flagged", () => {
    const safe = VAPORWAVE_FILTER_GROUPS.find((g) => g.id === "safe")!;
    expect(safe.styleIds).toHaveLength(12);
    for (const id of safe.styleIds)
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("safe");
    expect(getStyleCompatibility(getStyleById("vapor-frame-crown")!).level).toBe("risky");
  });

  it("24 retro image fonts self-hosted; gradient SVG export", () => {
    expect(VAPORWAVE_IMAGE_FONTS).toHaveLength(24);
    for (const font of VAPORWAVE_IMAGE_FONTS) {
      expect(
        existsSync(join(process.cwd(), "public/fonts/vaporwave", `${font.slug}.woff2`)),
        font.slug,
      ).toBe(true);
    }
    const svg = buildSvg({
      text: "Aesthetic Dream",
      fontFamily: "Monoton",
      fontSize: 64,
      fontWeight: 400,
      fontBase64: "AAAA",
      textWidth: 600,
      color: "#ffffff",
      background: "#2b1055",
      backgroundGradient: ["#2b1055", "#ff9a9e"],
      textGradient: ["#ff71ce", "#01cdfe"],
    });
    expect(svg).toContain("linearGradient");
    expect(svg).toContain('fill="url(#bg-gradient)"');
    expect(svg).toContain('fill="url(#text-gradient)"');
  });
});
