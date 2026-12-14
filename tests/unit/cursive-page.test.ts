import { describe, expect, it } from "vitest";
import { MVP_TOOL_PAGES } from "@/content/tools/mvp-tools";
import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { getStyleById, getStylesByCategory } from "@/lib/unicode/registry";

const NEW_CURSIVE_IDS = [
  "flower-cursive",
  "moon-cursive",
  "starlight-cursive",
  "wing-cursive",
  "crown-cursive",
  "butterfly-cursive",
  "quote-cursive",
  "signature-cursive",
  "aesthetic-cursive",
] as const;

describe("cursive page (fancy-standard rebuild)", () => {
  it("shows 38 cursive styles on the page, all in the cursive category", () => {
    const pageIds = MVP_TOOL_PAGES["cursive-font-generator"].styleIds;
    expect(pageIds).toHaveLength(38);
    expect(new Set(pageIds).size).toBe(38);
    const categoryIds = getStylesByCategory("cursive-script").map((s) => s.id);
    expect(categoryIds).toHaveLength(38);
    for (const id of pageIds) {
      expect(categoryIds).toContain(id);
    }
  });

  it("new decorated styles wrap script text and preserve unmapped input", () => {
    for (const id of NEW_CURSIVE_IDS) {
      const style = getStyleById(id);
      expect(style, id).toBeDefined();
      const out = style!.transform("Hi 019! محمد 🔥");
      expect(out).toContain("019!");
      expect(out).toContain("محمد");
      expect(out).toContain("🔥");
      expect(style!.transform("")).toBe("");
    }
    expect(getStyleById("flower-cursive")!.transform("Hi")).toBe("✿ ℋ𝒾 ✿");
    expect(getStyleById("signature-cursive")!.transform("Hi")).toBe("— 𝓗𝓲 —");
  });

  it("wing cursive is tagged may-show-boxes, others usually work", () => {
    expect(
      getStyleCompatibility(getStyleById("wing-cursive")!).level,
    ).toBe("risky");
    expect(
      getStyleCompatibility(getStyleById("flower-cursive")!).level,
    ).toBe("usually");
    expect(
      getStyleCompatibility(getStyleById("underlined-script")!).level,
    ).toBe("risky");
  });
});
