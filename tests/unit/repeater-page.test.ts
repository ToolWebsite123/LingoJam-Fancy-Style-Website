import { describe, expect, it } from "vitest";
import {
  buildRepeat, fitCount, outputLength, resolveSeparator,
  type RepeaterOptions,
} from "@/lib/repeater/repeater";

const base: RepeaterOptions = {
  count: 5, mode: "whole", separator: "newline", customSeparator: " | ",
  numbering: "none", prefix: "", suffix: "", trim: true,
};

describe("text repeater", () => {
  it("repeats whole text with separators", () => {
    expect(buildRepeat("Hello", base).output).toBe("Hello\nHello\nHello\nHello\nHello");
    expect(buildRepeat("Hello", { ...base, separator: "comma" }).output)
      .toBe("Hello, Hello, Hello, Hello, Hello");
    expect(buildRepeat("Hello", { ...base, separator: "blank", count: 2 }).output)
      .toBe("Hello\n\nHello");
    expect(buildRepeat("★", { ...base, separator: "none" }).output).toBe("★★★★★");
  });

  it("custom separator keeps spaces and supports escapes", () => {
    expect(buildRepeat("Hello", { ...base, separator: "custom", count: 3 }).output)
      .toBe("Hello | Hello | Hello");
    expect(resolveSeparator({ ...base, separator: "custom", customSeparator: "\\n--\\t" }))
      .toBe("\n--\t");
  });

  it("numbering + prefix/suffix + separator combine", () => {
    const r = buildRepeat("Hello", {
      ...base, count: 3, separator: "comma", numbering: "dot", prefix: "[", suffix: "]",
    });
    expect(r.output).toBe("1. [Hello], 2. [Hello], 3. [Hello]");
    expect(buildRepeat("Hi", { ...base, count: 2, separator: "space", numbering: "suffix" }).output)
      .toBe("Hi 1 Hi 2");
    expect(buildRepeat("Hi", { ...base, count: 2, separator: "space", numbering: "hash" }).output)
      .toBe("#1 Hi #2 Hi");
  });

  it("modes: each line / word / character", () => {
    expect(buildRepeat("A\nB", { ...base, mode: "line", count: 2 }).output).toBe("A\nA\nB\nB");
    expect(buildRepeat("hi yo", { ...base, mode: "word", count: 2, separator: "space" }).output)
      .toBe("hi hi yo yo");
    expect(buildRepeat("ab", { ...base, mode: "char", count: 3, separator: "none" }).output)
      .toBe("aaabbb");
    // grapheme: emoji stays one unit
    expect(buildRepeat("❤️x", { ...base, mode: "char", count: 2, separator: "none" }).totalItems).toBe(4);
  });

  it("accurate counts: separators/numbers are not words", () => {
    const r = buildRepeat("Hello", { ...base, separator: "custom", numbering: "dot" });
    expect(r.stats.words).toBe(5);
    expect(r.stats.lines).toBe(1);
    expect(r.stats.chars).toBe(r.output.length);
    expect(buildRepeat("Hello", base).stats).toMatchObject({ words: 5, lines: 5, chars: 29 });
  });

  it("outputLength matches built output incl. numbering digits", () => {
    const opts = { ...base, separator: "comma" as const, numbering: "dot" as const, prefix: "[", suffix: "]" };
    for (const n of [1, 9, 10, 99, 100, 1000]) {
      expect(outputLength("Hello", opts, n)).toBe(buildRepeat("Hello", { ...opts, count: n }).output.length);
    }
  });

  it("fitCount finds largest count within limit", () => {
    // "Hello" + newline: 6n-1 <= 280 -> n=46 (275), 47=281
    expect(fitCount("Hello", base, 280)).toBe(46);
    expect(fitCount("Hello", base, 4)).toBe(0);
    const n = fitCount("Hello", { ...base, numbering: "dot" }, 2000);
    expect(outputLength("Hello", { ...base, numbering: "dot" }, n)).toBeLessThanOrEqual(2000);
    expect(outputLength("Hello", { ...base, numbering: "dot" }, n + 1)).toBeGreaterThan(2000);
  });

  it("50,000 repeats build fast with truncated preview, full output intact", () => {
    const start = performance.now();
    const r = buildRepeat("Hello", { ...base, count: 50_000, separator: "space" });
    expect(performance.now() - start).toBeLessThan(2000);
    expect(r.effectiveCount).toBe(50_000);
    expect(r.stats.chars).toBe(299_999);
    expect(r.truncatedPreview).toBe(true);
    expect(r.preview.length).toBe(5000);
    expect(r.output.endsWith("Hello")).toBe(true);
  });

  it("clamps over-limit explicitly, never silently", () => {
    const r = buildRepeat("Hello", { ...base, count: 60_000 });
    expect(r.clamped).toBe(true);
    expect(r.effectiveCount).toBe(50_000);
    expect(r.requestedCount).toBe(60_000);
  });
});
