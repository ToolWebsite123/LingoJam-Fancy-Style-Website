import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PHASE3_TOOL_PAGES } from "@/content/tools/phase3-tools";
import { ZALGO_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import { ZALGO_FILTER_GROUPS, ZALGO_STYLE_IDS } from "@/lib/zalgo/groups";
import {
  countCombiningMarks,
  decodeZalgoShare,
  encodeZalgoShare,
  unzalgo,
  zalgoCounts,
  zalgoText,
} from "@/lib/zalgo/zalgo";
import { encodeGif } from "@/lib/zalgo/gif";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";

describe("zalgo & glitch text generator page", () => {
  it("132 styles 6x22, registry 1626, unique outputs", () => {
    expect(ZALGO_STYLE_IDS).toHaveLength(132);
    expect(new Set(ZALGO_STYLE_IDS).size).toBe(132);
    for (const id of ZALGO_STYLE_IDS)
      expect(getStyleById(id), id).toBeDefined();
    expect(TEXT_STYLES.length).toBe(1626);
    const groups = ZALGO_FILTER_GROUPS.filter(
      (g) => g.id !== "all" && g.id !== "safe",
    );
    expect(groups.map((g) => g.id)).toEqual([
      "light",
      "heavy",
      "creeping",
      "cursed",
      "decorated",
      "framed",
    ]);
    for (const g of groups) expect(g.styleIds, g.id).toHaveLength(22);
    expect(PHASE3_TOOL_PAGES["zalgo-text-generator"].styleIds).toHaveLength(132);
    expect(PHASE3_TOOL_PAGES["zalgo-text-generator"].seoTitle).toContain("132");
    for (const sample of ["Hello World 2026", "Glitch Text 123", "Big BHRZ eglo 239!"]) {
      const out = ZALGO_STYLE_IDS.map(
        (id) => getStyleById(id)!.transform(sample),
      );
      expect(new Set(out).size, sample).toBe(132);
    }
  });

  it("seed is deterministic and shareable; regenerate changes output", () => {
    const options = { above: 4, mid: 1, below: 4, seed: "void-7" };
    expect(zalgoText("Glitch Text 123", options)).toBe(
      zalgoText("Glitch Text 123", options),
    );
    expect(zalgoText("Glitch Text 123", options)).not.toBe(
      zalgoText("Glitch Text 123", { ...options, seed: "void-8" }),
    );
    const hash = encodeZalgoShare({
      text: "He Comes",
      above: 6,
      mid: 2,
      below: 6,
      seed: "void-7",
    });
    expect(decodeZalgoShare(hash)).toEqual({
      text: "He Comes",
      above: 6,
      mid: 2,
      below: 6,
      seed: "void-7",
    });
    expect(decodeZalgoShare("#nonsense")).toBeNull();
  });

  it("digits decorated, punctuation/emoji/Urdu/spaces preserved unmarked", () => {
    const out = zalgoText("A1! سلام 😀", { above: 2, mid: 1, below: 2, seed: 5 });
    expect(out).toContain("!");
    expect(out).toContain("سلام");
    expect(out).toContain("😀");
    // A and 1 each carry 5 marks; nothing else does.
    expect(countCombiningMarks(out)).toBe(10);
    expect(unzalgo(out).text).toBe("A1! سلام 😀");
    // Zero sliders = clean text (LingoJam still added a mark at 0).
    expect(zalgoText("Clean 123", { above: 0, mid: 0, below: 0 })).toBe("Clean 123");
  });

  it("direction sliders are independent; creeping grows across text", () => {
    const aboveOnly = zalgoText("Hello", { above: 3, below: 0, seed: 1 });
    expect(countCombiningMarks(aboveOnly)).toBe(15);
    const creep = zalgoText("abcdefghij", {
      above: 10,
      below: 0,
      seed: 1,
      distribution: "creep-up",
    });
    const perChar = creep.match(/[a-j][\u0300-\u036F]*/g) ?? [];
    expect(perChar).toHaveLength(10);
    expect(countCombiningMarks(perChar[0]!)).toBeLessThan(
      countCombiningMarks(perChar[9]!),
    );
  });

  it("unzalgo keeps accents and cleans light zalgo", () => {
    const light = zalgoText("Hello", { above: 1, below: 0, seed: 3 });
    expect(unzalgo(light, { keepAccents: true })).toEqual({
      text: "Hello",
      removed: 5,
    });
    // Decomposed café keeps its accent; zalgo marks around it go.
    const mixed = `cafe\u0301 ${zalgoText("void", { above: 3, below: 3, seed: 9 })}`;
    const cleaned = unzalgo(mixed, { keepAccents: true });
    expect(cleaned.text).toBe("café void");
    expect(cleaned.removed).toBe(24);
    expect(unzalgo("café", { keepAccents: false }).text).toBe("cafe");
  });

  it("counts: visible/codepoints/marks/X weighted", () => {
    const out = zalgoText("Hi 1", { above: 2, mid: 1, below: 2, seed: 42 });
    const counts = zalgoCounts(out);
    expect(counts.visible).toBe(4);
    expect(counts.marks).toBe(15);
    expect(counts.codePoints).toBe(19);
    expect(counts.xWeighted).toBe(19);
  });

  it("lightest 12 honest safe group; heavy styles risky", () => {
    const safe = ZALGO_FILTER_GROUPS.find((g) => g.id === "safe")!;
    expect(safe.styleIds).toHaveLength(12);
    for (const id of ["zalgo-void-30", "zalgo-chaos-20", "cursed-void-fraktur"])
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
  });

  it("GIF encoder produces a real animated GIF89a", () => {
    const width = 8;
    const height = 4;
    const frame = (r: number, g: number, b: number) => {
      const rgba = new Uint8ClampedArray(width * height * 4);
      for (let i = 0; i < width * height; i += 1) {
        rgba[i * 4] = r;
        rgba[i * 4 + 1] = g;
        rgba[i * 4 + 2] = b;
        rgba[i * 4 + 3] = 255;
      }
      return { rgba, delayCs: 13 };
    };
    const gif = encodeGif(width, height, [frame(255, 0, 80), frame(0, 229, 255)]);
    expect(String.fromCharCode(...gif.subarray(0, 6))).toBe("GIF89a");
    expect(gif[gif.length - 1]).toBe(0x3b);
    // NETSCAPE looping extension + 2 image descriptors
    const text = String.fromCharCode(...gif);
    expect(text).toContain("NETSCAPE2.0");
    expect(gif.filter((byte) => byte === 0x2c).length).toBeGreaterThanOrEqual(2);
  });

  it("24 horror image fonts self-hosted", () => {
    expect(ZALGO_IMAGE_FONTS).toHaveLength(24);
    for (const font of ZALGO_IMAGE_FONTS) {
      expect(
        existsSync(join(process.cwd(), "public/fonts/zalgo", `${font.slug}.woff2`)),
        font.slug,
      ).toBe(true);
    }
  });
});
