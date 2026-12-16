import { describe, expect, it } from "vitest";
import { searchLocalCatalog } from "@/lib/search";

describe("Part A search modal catalog", () => {
  it("Popular Live Tools excludes the home entry and still lists 6 tools", () => {
    const { tools } = searchLocalCatalog("");
    expect(tools).toHaveLength(6);
    expect(tools.some((t) => t.href === "/")).toBe(false);
    expect(tools.some((t) => /Home$/.test(t.title))).toBe(false);
    expect(tools[0]?.href).toBe("/fancy-text-generator");
  });
});

import { clampedOutputFontSize } from "@/components/useExpandableOutput";

describe("Part A long output clamp", () => {
  it("shrinks font size as output length grows", () => {
    expect(clampedOutputFontSize("Hi", 21)).toBe(21);
    expect(clampedOutputFontSize("x".repeat(25), 21)).toBe(19);
    expect(clampedOutputFontSize("x".repeat(40), 21)).toBe(17);
    expect(clampedOutputFontSize("x".repeat(60), 21)).toBe(15);
    expect(clampedOutputFontSize("x".repeat(120), 21)).toBe(13);
    expect(clampedOutputFontSize("x".repeat(120), 12)).toBe(12);
  });
});
