import { describe, expect, it } from "vitest";
import { buildSvg, escapeXml, formatCodePoints } from "@/lib/image/svgExport";
import {
  composeSelectedWords,
  selectedWordTokens,
} from "@/lib/unicode/selectedWords";
import { getStyleById } from "@/lib/unicode/registry";

describe("SVG export", () => {
  const base = {
    text: "Hello & <World>",
    fontFamily: "Great Vibes",
    fontWeight: 400,
    color: "#800F3A",
    fontSize: 48,
    fontBase64: "d09GMg==",
    textWidth: 200,
  };

  it("embeds the font as base64 @font-face and escapes text", () => {
    const svg = buildSvg({ ...base, background: null });
    expect(svg).toContain("@font-face");
    expect(svg).toContain("data:font/woff2;base64,d09GMg==");
    expect(svg).toContain("Hello &amp; &lt;World&gt;");
    expect(svg).toContain('font-family="Great Vibes"');
    expect(svg).toContain('fill="#800F3A"');
    expect(svg).not.toContain("<rect");
  });

  it("adds a background rect only when a background is chosen", () => {
    const svg = buildSvg({ ...base, background: "#FFF8FB" });
    expect(svg).toContain('<rect width=');
    expect(svg).toContain('fill="#FFF8FB"');
  });

  it("escapeXml covers quotes", () => {
    expect(escapeXml(`a"b'c`)).toBe("a&quot;b&apos;c");
  });
});

describe("alphabet code points", () => {
  it("formats BMP and astral glyphs", () => {
    expect(formatCodePoints("A")).toBe("U+0041");
    expect(formatCodePoints("𝒜")).toBe("U+1D49C");
    expect(formatCodePoints("ℬ")).toBe("U+212C");
  });
});

describe("selected-words editor", () => {
  it("styles only selected words, spacing preserved", () => {
    const bold = getStyleById("bold");
    expect(bold).toBeDefined();
    const out = composeSelectedWords("Hello  Beautiful World", new Set([1]), "bold");
    expect(out).toBe(`Hello  ${bold!.transform("Beautiful")} World`);
  });

  it("no selection or unknown style returns input unchanged", () => {
    expect(composeSelectedWords("Hello World", new Set(), "bold")).toBe("Hello World");
    expect(composeSelectedWords("Hello World", new Set([0]), "nope")).toBe("Hello World");
  });

  it("tokens split on whitespace", () => {
    expect(selectedWordTokens("  one  two three ")).toEqual(["one", "two", "three"]);
    expect(selectedWordTokens("")).toEqual([]);
  });
});
