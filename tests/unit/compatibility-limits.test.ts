import { describe, expect, it } from "vitest";
import { evaluateNameLimit } from "@/components/NameLimitChecker";
import {
  getStyleCompatibility,
  isSafeStyle,
} from "@/lib/unicode/compatibility";
import { getStyleById, TEXT_STYLES } from "@/lib/unicode/registry";

describe("style compatibility badges", () => {
  it("marks bold/italic/small-caps families as safe everywhere", () => {
    for (const id of ["bold", "bold-sans", "italic", "small-caps", "monospace"]) {
      const style = getStyleById(id);
      expect(style, id).toBeTruthy();
      expect(getStyleCompatibility(style!).level).toBe("safe");
      expect(isSafeStyle(style!)).toBe(true);
    }
  });

  it("marks squared/negative/zalgo styles as may-show-boxes; plain circled usually works", () => {
    expect(getStyleCompatibility(getStyleById("bubble")!).level).toBe(
      "usually",
    );
    for (const id of ["squared", "zalgo", "negative-circle"]) {
      const style = getStyleById(id);
      expect(style, id).toBeTruthy();
      expect(getStyleCompatibility(style!).level).toBe("risky");
    }
  });

  it("every style gets a level and the safe set is non-empty but selective", () => {
    const levels = TEXT_STYLES.map((s) => getStyleCompatibility(s).level);
    expect(levels).toHaveLength(TEXT_STYLES.length);
    const safeCount = levels.filter((l) => l === "safe").length;
    expect(safeCount).toBeGreaterThan(0);
    expect(safeCount).toBeLessThan(TEXT_STYLES.length / 2);
  });
});

describe("name limit checker counts", () => {
  it("plain text: visible count equals UTF-16 count", () => {
    const result = evaluateNameLimit("ShadowKing12", 12);
    expect(result.visibleCount).toBe(12);
    expect(result.utf16Count).toBe(12);
    expect(result.fits).toBe(true);
  });

  it("styled mathematical letters count double in UTF-16", () => {
    const styled = getStyleById("bold")!.transform("ShadowKing");
    const result = evaluateNameLimit(styled, 12);
    expect(result.visibleCount).toBe(10);
    expect(result.utf16Count).toBe(20);
    expect(result.fits).toBe(false);
  });
});
