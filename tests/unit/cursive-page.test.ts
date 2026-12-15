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
  it("shows 128 cursive styles on the page, all in the cursive category", () => {
    const pageIds = MVP_TOOL_PAGES["cursive-font-generator"].styleIds;
    expect(pageIds).toHaveLength(128);
    expect(new Set(pageIds).size).toBe(128);
    const categoryIds = getStylesByCategory("cursive-script").map((s) => s.id);
    expect(categoryIds).toHaveLength(128);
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

describe("cursive consistency expansion (38 -> 68)", () => {
  const NEW_IDS = [
    "cursive-caps","cursive-lowercase","cursive-strike","cursive-slash",
    "circled-cursive","superscript-cursive-mix","wide-spaced-cursive",
    "bold-cursive-caps","bold-cursive-lowercase","bold-cursive-slash",
    "bold-cursive-overline","bold-cursive-dotted","circled-bold-cursive",
    "small-caps-bold-cursive-mix","wide-spaced-bold-cursive",
    "diamond-cursive","lightning-cursive","arrow-cursive","star-cursive",
    "heart-cursive","brackets-script","royal-script","sparkle-bold-cursive",
    "crown-bold-cursive","moon-bold-cursive","butterfly-bold-cursive",
    "music-bold-cursive","quote-bold-cursive",
    // pre-existing bold-script line styles, now also listed on cursive page
    "bold-script-double-underline","bold-script-wavy",
  ] as const;

  it("all new styles resolve, are unique and preserve Urdu/emoji", () => {
    const outputs = new Set<string>();
    for (const id of NEW_IDS) {
      const style = getStyleById(id);
      expect(style, id).toBeDefined();
      const out = style!.transform("Hello World 2026");
      expect(outputs.has(out), id).toBe(false);
      outputs.add(out);
      const mixed = style!.transform("محمد Hi 😀");
      expect(mixed, id).toContain("😀");
      // combining marks never attach to Urdu letters
      expect(mixed, id).not.toMatch(/[\u0600-\u06FF][\u0300-\u036F\u20DD]/);
      expect(style!.transform(""), id).toBe("");
    }
    // pure Urdu is never split apart by wide spacing
    expect(getStyleById("wide-spaced-cursive")!.transform("محمد")).toBe("محمد");
    expect(getStyleById("wide-spaced-bold-cursive")!.transform("محمد")).toBe("محمد");
  });

  it("line-mark/circled/royal styles are risky; safe set stays 3", () => {
    for (const id of ["cursive-strike","cursive-slash","circled-cursive","bold-cursive-slash","bold-cursive-overline","bold-cursive-dotted","circled-bold-cursive","royal-script"]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).toBe("risky");
    }
    for (const id of ["bold-script","bold-script-spaced","signature-cursive"]) {
      expect(getStyleCompatibility(getStyleById(id)!).level, id).not.toBe("risky");
    }
  });

  it("seo title/description carry the 128 count", () => {
    const config = MVP_TOOL_PAGES["cursive-font-generator"];
    expect(config.seoTitle).toContain("128 Copy & Paste Styles");
    expect(config.seoDescription).toContain("128 flowing cursive");
  });
});
