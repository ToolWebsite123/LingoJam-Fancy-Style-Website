import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  computeWindowRange,
  WINDOWED_SHOW_ALL_THRESHOLD,
} from "@/components/StyleList";

describe("Part A item 10 windowed Show-all", () => {
  it("windows only large sets", () => {
    expect(WINDOWED_SHOW_ALL_THRESHOLD).toBe(240);
    expect(1626).toBeGreaterThan(WINDOWED_SHOW_ALL_THRESHOLD);
    expect(132).toBeLessThanOrEqual(WINDOWED_SHOW_ALL_THRESHOLD);
  });

  it("renders a bounded slice at the top with bottom spacer", () => {
    // Mobile compact cards: 1 col, 64px rows, 12px gap, 844px viewport
    const r = computeWindowRange({
      total: 1626,
      cols: 1,
      rowHeight: 64,
      gap: 12,
      scrollOffset: 0,
      viewportHeight: 844,
    });
    expect(r.startIndex).toBe(0);
    expect(r.endIndex).toBeLessThan(60); // not 1626 DOM cards
    expect(r.paddingTop).toBe(0);
    expect(r.paddingBottom).toBeGreaterThan(100_000);
    // Total height preserved: spacers + rendered rows ~= full list height
    const rendered = r.endIndex - r.startIndex;
    const totalHeight =
      r.paddingTop + rendered * 64 + (rendered - 1) * 12 + r.paddingBottom;
    expect(Math.abs(totalHeight - (1626 * 64 + 1625 * 12))).toBeLessThanOrEqual(12);
  });

  it("windows around a deep scroll position and reaches the end", () => {
    const mid = computeWindowRange({
      total: 1626,
      cols: 2,
      rowHeight: 76,
      gap: 12,
      scrollOffset: 40_000,
      viewportHeight: 900,
    });
    expect(mid.startIndex).toBeGreaterThan(800);
    expect(mid.endIndex - mid.startIndex).toBeLessThan(80);
    expect(mid.paddingTop).toBeGreaterThan(0);
    expect(mid.paddingBottom).toBeGreaterThan(0);

    const end = computeWindowRange({
      total: 1626,
      cols: 2,
      rowHeight: 76,
      gap: 12,
      scrollOffset: 813 * 88,
      viewportHeight: 900,
    });
    expect(end.endIndex).toBe(1626);
    expect(end.paddingBottom).toBe(0);
  });

  it("every card gets content-visibility with per-type intrinsic size", () => {
    const list = readFileSync("components/StyleList.tsx", "utf8");
    expect(list).not.toContain("index >= INITIAL_LAZY_RENDER_COUNT");
    expect(list).toContain("lj-icon-copy"); // sprite, not per-card SVG
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toContain(".compact-card-perf");
    expect(css).toContain("content-visibility: auto");
    const compact = readFileSync("components/CompactStyleCard.tsx", "utf8");
    expect(compact).toContain('href="#lj-icon-copy"');
    expect(compact).not.toContain("MoreHorizontal");
  });
});
