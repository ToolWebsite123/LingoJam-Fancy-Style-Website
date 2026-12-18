import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { TEXT_STYLE_COUNT } from "@/lib/site-config";
import { TEXT_STYLES } from "@/lib/unicode/registry";
import {
  FULL_CATALOG_LAZY_RENDER_COUNT,
  INITIAL_LAZY_RENDER_COUNT,
  LOAD_MORE_INCREMENT,
} from "@/components/StyleList";

describe("Part 4 item 23 lazy style rendering", () => {
  it("renders first 40 and batches +40", () => {
    expect(INITIAL_LAZY_RENDER_COUNT).toBe(40);
    expect(FULL_CATALOG_LAZY_RENDER_COUNT).toBe(40);
    expect(LOAD_MORE_INCREMENT).toBe(40);
  });
  it("StyleList loads more on click only, never on scroll (Audit Part 2)", () => {
    const src = readFileSync("components/StyleList.tsx", "utf8");
    expect(src).not.toContain("new IntersectionObserver");
    // lazy-load-sentinel testid is kept as the Load More panel container
    // for e2e compatibility; it no longer triggers loading on scroll.
    expect(src).toContain("load-more-styles-button");
    // Final partial batch must stay reachable (remaining 1..39).
    expect(src).toContain("remainingCount > 0");
    // only visible slice is transformed
    expect(src).toContain("styles.slice(renderStart, renderEnd)");
  });
  it("curated pages no longer render all styles initially", () => {
    expect(readFileSync("components/CursiveTool.tsx", "utf8")).not.toContain(
      "initialVisibleCount={styleIds.length}",
    );
    expect(readFileSync("components/ToolLandingPage.tsx", "utf8")).not.toContain(
      "initialVisibleCount={20}",
    );
  });
  it("filter changes reset visible count via remount key", () => {
    const src = readFileSync("components/FancyTextGenerator.tsx", "utf8");
    expect(src).toContain("${activeCuratedGroup}-${styleQuery}-${sortMode}-${safeOnly}");
    // Copy All + selected-words operate on the full set, not the visible slice
    expect(src).toContain("return filteredStyles");
    expect(src).toContain("styles={curatedStyles ?? TEXT_STYLES}");
  });
  it("symbols render 40 first, Show more click only (Audit Part 2)", () => {
    const src = readFileSync("components/SymbolsTool.tsx", "utf8");
    expect(src).toContain("const PAGE_SIZE = 40");
    expect(src).not.toContain("new IntersectionObserver");
    expect(src).toContain("symbols-show-more");
  });
});

describe("Part 4 perf: registry not in Header bundle", () => {
  it("TEXT_STYLE_COUNT matches registry and Header does not import it", () => {
    expect(TEXT_STYLE_COUNT).toBe(TEXT_STYLES.length);
    expect(readFileSync("components/Header.tsx", "utf8")).not.toContain(
      "lib/unicode/registry",
    );
  });
});
